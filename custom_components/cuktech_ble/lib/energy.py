"""Native per-port energy metering, session tracking, and Wh charge limits."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from .ports import PORTS, PortInfo

CHARGE_LIMIT_MODE_ONCE = "once"
CHARGE_LIMIT_MODE_ALWAYS = "always"
CHARGE_LIMIT_MODES: tuple[str, ...] = (
    CHARGE_LIMIT_MODE_ONCE,
    CHARGE_LIMIT_MODE_ALWAYS,
)
MAX_CHARGE_LIMIT_WH = 1000.0
MAX_LOW_POWER_CUTOFF_W = 120.0
MAX_INTEGRATION_GAP_S = 60.0
CHARGE_END_DEBOUNCE_S = 5.0
LOW_POWER_DEBOUNCE_S = 30.0


@dataclass(frozen=True)
class PortEnergySnapshot:
    """Immutable energy and session view exposed to HA entities."""

    total_kwh: float
    session_wh: float
    peak_power_w: float
    is_charging: bool
    limit_wh: float
    limit_mode: str
    remaining_wh: float | None
    limit_triggered: bool
    low_power_cutoff_w: float = 0.0


@dataclass(frozen=True)
class EnergyEvent:
    """Discrete charging lifecycle event emitted by the tracker."""

    port: str
    event_type: str  # "charge_end" or "limit_reached"
    data: dict[str, Any]


@dataclass
class _PortState:
    total_wh: float = 0.0
    session_wh: float = 0.0
    peak_power_w: float = 0.0
    is_charging: bool = False
    session_start_ts: float | None = None
    idle_since_ts: float | None = None
    last_ts: float | None = None
    last_power_w: float = 0.0
    limit_wh: float = 0.0
    limit_mode: str = CHARGE_LIMIT_MODE_ONCE
    limit_triggered: bool = False
    low_power_cutoff_w: float = 0.0
    low_power_armed: bool = False
    low_power_since_ts: float | None = None
    low_power_triggered: bool = False


class EnergyManager:
    """Pure-Python per-port energy integrator and Wh charge-limit controller."""

    def __init__(
        self,
        *,
        max_gap_s: float = MAX_INTEGRATION_GAP_S,
        charge_end_debounce_s: float = CHARGE_END_DEBOUNCE_S,
        low_power_debounce_s: float = LOW_POWER_DEBOUNCE_S,
    ) -> None:
        self._max_gap_s = max_gap_s
        self._debounce_s = charge_end_debounce_s
        self._low_power_debounce_s = low_power_debounce_s
        self._ports: dict[str, _PortState] = {p: _PortState() for p in PORTS}

    def load_state(self, stored: dict[str, Any] | None) -> None:
        """Restore persisted cumulative energy and charge-limit settings."""
        if not isinstance(stored, dict):
            return
        ports_data = stored.get("ports")
        if not isinstance(ports_data, dict):
            return
        for port, state in self._ports.items():
            entry = ports_data.get(port)
            if not isinstance(entry, dict):
                continue
            total_wh = entry.get("total_wh")
            if isinstance(total_wh, (int, float)) and total_wh >= 0:
                state.total_wh = float(total_wh)
            limit_wh = entry.get("limit_wh")
            if isinstance(limit_wh, (int, float)) and 0 <= limit_wh <= MAX_CHARGE_LIMIT_WH:
                state.limit_wh = float(limit_wh)
            limit_mode = entry.get("limit_mode")
            if limit_mode in CHARGE_LIMIT_MODES:
                state.limit_mode = str(limit_mode)
            cutoff_w = entry.get("low_power_cutoff_w")
            if isinstance(cutoff_w, (int, float)) and 0 <= cutoff_w <= MAX_LOW_POWER_CUTOFF_W:
                state.low_power_cutoff_w = float(cutoff_w)

    def dump_state(self) -> dict[str, Any]:
        """Serialize persistent state (cumulative energy and limit config)."""
        return {
            "ports": {
                port: {
                    "total_wh": round(state.total_wh, 6),
                    "limit_wh": round(state.limit_wh, 2),
                    "limit_mode": state.limit_mode,
                    "low_power_cutoff_w": round(state.low_power_cutoff_w, 1),
                }
                for port, state in self._ports.items()
            }
        }

    def set_limit(self, port: str, limit_wh: float) -> None:
        """Set or disable (0) the Wh charge limit for a port."""
        if port not in self._ports:
            raise ValueError(f"unknown port {port!r}")
        if not (0.0 <= limit_wh <= MAX_CHARGE_LIMIT_WH):
            raise ValueError(
                f"limit_wh must be between 0 and {MAX_CHARGE_LIMIT_WH}"
            )
        state = self._ports[port]
        state.limit_wh = round(float(limit_wh), 2)
        if state.limit_wh == 0.0:
            state.limit_triggered = False

    def set_limit_mode(self, port: str, mode: str) -> None:
        """Set the charge-limit mode ('once' or 'always') for a port."""
        if port not in self._ports:
            raise ValueError(f"unknown port {port!r}")
        if mode not in CHARGE_LIMIT_MODES:
            raise ValueError(f"unsupported limit mode {mode!r}")
        self._ports[port].limit_mode = mode

    def set_low_power_cutoff(self, port: str, cutoff_w: float) -> None:
        """Set or disable (0) auto-shutoff when charging power drops below cutoff_w."""
        if port not in self._ports:
            raise ValueError(f"unknown port {port!r}")
        if not (0.0 <= cutoff_w <= MAX_LOW_POWER_CUTOFF_W):
            raise ValueError(
                f"cutoff_w must be between 0 and {MAX_LOW_POWER_CUTOFF_W}"
            )
        state = self._ports[port]
        state.low_power_cutoff_w = round(float(cutoff_w), 1)
        state.low_power_since_ts = None
        if state.low_power_cutoff_w == 0.0:
            state.low_power_armed = False
            state.low_power_triggered = False

    def on_disconnect(self) -> None:
        """Reset integration timestamps so offline gaps never add phantom energy."""
        for state in self._ports.values():
            state.last_ts = None
            state.last_power_w = 0.0

    def snapshots(self) -> tuple[dict[str, PortEnergySnapshot], float]:
        """Return current snapshots for all ports and combined total kWh."""
        out: dict[str, PortEnergySnapshot] = {}
        total_wh = 0.0
        for port, state in self._ports.items():
            total_wh += state.total_wh
            remaining = (
                round(max(0.0, state.limit_wh - state.session_wh), 2)
                if state.limit_wh > 0
                else None
            )
            out[port] = PortEnergySnapshot(
                total_kwh=round(state.total_wh / 1000.0, 4),
                session_wh=round(state.session_wh, 2),
                peak_power_w=round(state.peak_power_w, 2),
                is_charging=state.is_charging,
                limit_wh=round(state.limit_wh, 2),
                limit_mode=state.limit_mode,
                remaining_wh=remaining,
                limit_triggered=state.limit_triggered,
                low_power_cutoff_w=round(state.low_power_cutoff_w, 1),
            )
        return out, round(total_wh / 1000.0, 4)

    def update(
        self,
        ports: dict[str, PortInfo],
        now: float,
    ) -> tuple[dict[str, PortEnergySnapshot], float, list[str], list[EnergyEvent]]:
        """Ingest a fresh telemetry sample and return updated state and actions."""
        shutoff_ports: list[str] = []
        events: list[EnergyEvent] = []

        for port, state in self._ports.items():
            info = ports.get(port)
            if info is None:
                continue

            active = bool(info.in_use or info.power_w > 0.0)
            power_w = max(0.0, float(info.power_w)) if active else 0.0

            # Trapezoidal energy integration over bounded intervals.
            delta_wh = 0.0
            if state.last_ts is not None:
                dt = now - state.last_ts
                if 0.0 < dt <= self._max_gap_s:
                    avg_w = (state.last_power_w + power_w) / 2.0
                    delta_wh = avg_w * (dt / 3600.0)

            state.last_ts = now
            state.last_power_w = power_w

            if active:
                if not state.is_charging:
                    # Starting a brand-new session: do not integrate across the
                    # preceding idle period before the device was plugged in.
                    state.is_charging = True
                    state.session_wh = 0.0
                    state.peak_power_w = power_w
                    state.session_start_ts = now
                    state.limit_triggered = False
                    state.low_power_armed = False
                    state.low_power_since_ts = None
                    state.low_power_triggered = False
                    delta_wh = 0.0
                state.idle_since_ts = None

                if delta_wh > 0.0:
                    state.total_wh += delta_wh
                    state.session_wh += delta_wh
                if power_w > state.peak_power_w:
                    state.peak_power_w = power_w

                if (
                    state.limit_wh > 0.0
                    and not state.limit_triggered
                    and state.session_wh >= state.limit_wh
                ):
                    state.limit_triggered = True
                    shutoff_ports.append(port)
                    triggered_limit = state.limit_wh
                    events.append(
                        EnergyEvent(
                            port=port,
                            event_type="limit_reached",
                            data={
                                "session_wh": round(state.session_wh, 2),
                                "limit_wh": round(triggered_limit, 2),
                                "peak_power_w": round(state.peak_power_w, 2),
                                "limit_mode": state.limit_mode,
                            },
                        )
                    )
                    if state.limit_mode == CHARGE_LIMIT_MODE_ONCE:
                        state.limit_wh = 0.0

                # Low-power auto-shutoff: arm only once power exceeds cutoff_w,
                # then shut off if power stays at or below cutoff_w for debounce_s.
                if state.low_power_cutoff_w > 0.0 and not state.low_power_triggered:
                    if power_w > state.low_power_cutoff_w:
                        state.low_power_armed = True
                        state.low_power_since_ts = None
                    elif state.low_power_armed:
                        if state.low_power_since_ts is None:
                            state.low_power_since_ts = now
                        elif (now - state.low_power_since_ts) >= self._low_power_debounce_s:
                            state.low_power_triggered = True
                            if port not in shutoff_ports:
                                shutoff_ports.append(port)
                            events.append(
                                EnergyEvent(
                                    port=port,
                                    event_type="low_power_shutoff",
                                    data={
                                        "power_w": round(power_w, 2),
                                        "cutoff_w": round(state.low_power_cutoff_w, 1),
                                        "session_wh": round(state.session_wh, 2),
                                        "peak_power_w": round(state.peak_power_w, 2),
                                    },
                                )
                            )
            else:
                if delta_wh > 0.0:
                    state.total_wh += delta_wh
                    if state.is_charging:
                        state.session_wh += delta_wh

                if state.is_charging:
                    if state.idle_since_ts is None:
                        state.idle_since_ts = now
                    if (now - state.idle_since_ts) >= self._debounce_s:
                        duration_s = (
                            round(max(0.0, state.idle_since_ts - state.session_start_ts), 1)
                            if state.session_start_ts is not None
                            else 0.0
                        )
                        state.is_charging = False
                        state.idle_since_ts = None
                        state.session_start_ts = None
                        state.low_power_armed = False
                        state.low_power_since_ts = None
                        state.low_power_triggered = False
                        events.append(
                            EnergyEvent(
                                port=port,
                                event_type="charge_end",
                                data={
                                    "session_wh": round(state.session_wh, 2),
                                    "peak_power_w": round(state.peak_power_w, 2),
                                    "duration_s": duration_s,
                                },
                            )
                        )
                        # If a 'once' limit was armed but the session ended
                        # naturally before reaching it, clear it (same semantics
                        # as kairui1108).
                        if (
                            state.limit_mode == CHARGE_LIMIT_MODE_ONCE
                            and not state.limit_triggered
                        ):
                            state.limit_wh = 0.0

        snaps, total_kwh = self.snapshots()
        return snaps, total_kwh, shutoff_ports, events
