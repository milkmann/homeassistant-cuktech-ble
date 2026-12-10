"""Unit tests for native energy metering, Wh charge limits, and countdowns."""

from __future__ import annotations

import pytest
from cuktech_ble.energy import (
    CHARGE_LIMIT_MODE_ALWAYS,
    CHARGE_LIMIT_MODE_ONCE,
    EnergyManager,
)
from cuktech_ble.ports import PortInfo, decode_negotiated_protocols, decode_port_info


def _port(port: str, *, power_w: float, in_use: bool | None = None) -> PortInfo:
    active = power_w > 0 if in_use is None else in_use
    voltage = 20.0 if active else 0.0
    current = round(power_w / voltage, 2) if active and voltage else 0.0
    return PortInfo(
        port=port,
        raw_uint32_le=0,
        in_use=active,
        protocol_code=0x0A if active else 0,
        protocol_name="pd_fixed" if active else "idle",
        voltage_v=voltage,
        current_a=current,
        power_w=power_w if active else 0.0,
    )


def test_trapezoidal_energy_integration_and_total_kwh() -> None:
    mgr = EnergyManager(max_gap_s=60.0, charge_end_debounce_s=5.0)

    # t=0: start charging at 60W on C1
    snaps, total_kwh, shutoff, events = mgr.update({"c1": _port("c1", power_w=60.0)}, 0.0)
    assert snaps["c1"].is_charging is True
    assert snaps["c1"].session_wh == 0.0
    assert total_kwh == 0.0
    assert not shutoff
    assert not events

    # t=36s (0.01h) at constant 60W -> 0.60 Wh = 0.0006 kWh
    snaps, total_kwh, shutoff, events = mgr.update({"c1": _port("c1", power_w=60.0)}, 36.0)
    assert snaps["c1"].session_wh == pytest.approx(0.60, abs=0.01)
    assert snaps["c1"].total_kwh == pytest.approx(0.0006, abs=0.0001)
    assert total_kwh == pytest.approx(0.0006, abs=0.0001)

    # Gap > max_gap_s (offline for 5 minutes) must NOT add phantom energy
    snaps, total_kwh, _, _ = mgr.update({"c1": _port("c1", power_w=60.0)}, 400.0)
    assert snaps["c1"].session_wh == pytest.approx(0.60, abs=0.01)
    assert total_kwh == pytest.approx(0.0006, abs=0.0001)


def test_charge_end_debounce_ignores_brief_dips_and_emits_on_idle() -> None:
    mgr = EnergyManager(max_gap_s=60.0, charge_end_debounce_s=5.0)
    mgr.update({"c1": _port("c1", power_w=45.0)}, 0.0)
    mgr.update({"c1": _port("c1", power_w=45.0)}, 36.0)

    # Brief 2s idle dip (e.g., PD renegotiation) should NOT end the session
    snaps, _, _, events = mgr.update({"c1": _port("c1", power_w=0.0)}, 38.0)
    assert snaps["c1"].is_charging is True
    assert not events

    snaps, _, _, events = mgr.update({"c1": _port("c1", power_w=45.0)}, 40.0)
    assert snaps["c1"].is_charging is True
    assert snaps["c1"].session_wh > 0.4
    assert not events

    # Sustained idle >= 5s emits charge_end and preserves last session_wh
    mgr.update({"c1": _port("c1", power_w=0.0)}, 50.0)
    snaps, _, _, events = mgr.update({"c1": _port("c1", power_w=0.0)}, 56.0)
    assert snaps["c1"].is_charging is False
    assert snaps["c1"].session_wh > 0.4
    assert len(events) == 1
    assert events[0].event_type == "charge_end"
    assert events[0].port == "c1"
    assert events[0].data["peak_power_w"] == 45.0

    # Starting a new session resets session_wh to 0
    snaps, _, _, events = mgr.update({"c1": _port("c1", power_w=30.0)}, 100.0)
    assert snaps["c1"].is_charging is True
    assert snaps["c1"].session_wh == 0.0
    assert snaps["c1"].peak_power_w == 30.0


def test_charge_limit_once_mode_triggers_shutoff_and_clears() -> None:
    mgr = EnergyManager(max_gap_s=60.0, charge_end_debounce_s=5.0)
    mgr.set_limit("c1", 1.0)
    mgr.set_limit_mode("c1", CHARGE_LIMIT_MODE_ONCE)

    mgr.update({"c1": _port("c1", power_w=100.0)}, 0.0)
    # 36s at 100W = 1.0 Wh -> hits limit
    snaps, _, shutoff, events = mgr.update({"c1": _port("c1", power_w=100.0)}, 36.0)

    assert shutoff == ["c1"]
    assert len(events) == 1
    assert events[0].event_type == "limit_reached"
    assert events[0].data["limit_wh"] == 1.0
    # 'once' clears limit_wh back to 0 after triggering
    assert snaps["c1"].limit_wh == 0.0
    assert snaps["c1"].limit_triggered is True


def test_charge_limit_always_mode_stays_armed_for_next_session() -> None:
    mgr = EnergyManager(max_gap_s=60.0, charge_end_debounce_s=5.0)
    mgr.set_limit("c2", 1.0)
    mgr.set_limit_mode("c2", CHARGE_LIMIT_MODE_ALWAYS)

    mgr.update({"c2": _port("c2", power_w=100.0)}, 0.0)
    snaps, _, shutoff, events = mgr.update({"c2": _port("c2", power_w=100.0)}, 36.0)
    assert shutoff == ["c2"]
    assert snaps["c2"].limit_wh == 1.0

    # Does not re-trigger during the same session
    _, _, shutoff2, _ = mgr.update({"c2": _port("c2", power_w=100.0)}, 40.0)
    assert shutoff2 == []

    # Ends session, starts new session -> triggers again
    mgr.update({"c2": _port("c2", power_w=0.0)}, 50.0)
    mgr.update({"c2": _port("c2", power_w=0.0)}, 60.0)
    mgr.update({"c2": _port("c2", power_w=100.0)}, 100.0)
    _, _, shutoff3, _ = mgr.update({"c2": _port("c2", power_w=100.0)}, 136.0)
    assert shutoff3 == ["c2"]


def test_persistence_roundtrip_and_disconnect_safety() -> None:
    mgr = EnergyManager()
    mgr.set_limit("a", 25.0)
    mgr.set_limit_mode("a", CHARGE_LIMIT_MODE_ALWAYS)
    mgr.update({"a": _port("a", power_w=20.0)}, 0.0)
    mgr.update({"a": _port("a", power_w=20.0)}, 36.0)  # 0.2 Wh

    dumped = mgr.dump_state()
    restored = EnergyManager()
    restored.load_state(dumped)

    snaps, total_kwh = restored.snapshots()
    assert snaps["a"].limit_wh == 25.0
    assert snaps["a"].limit_mode == CHARGE_LIMIT_MODE_ALWAYS
    assert total_kwh == pytest.approx(0.0002, abs=0.0001)

    # Disconnect resets timestamps so reconnect does not integrate gap
    restored.update({"a": _port("a", power_w=20.0)}, 10.0)
    restored.on_disconnect()
    snaps_after, _ = restored.update({"a": _port("a", power_w=20.0)}, 40.0)[:2]
    assert snaps_after["a"].total_kwh == pytest.approx(0.0002, abs=0.0001)


def test_low_power_cutoff_arms_above_threshold_and_shuts_off_after_debounce() -> None:
    mgr = EnergyManager()
    mgr.set_low_power_cutoff("c1", 5.0)

    # Starting below threshold does NOT arm or shut off immediately
    _, _, shutoff, events = mgr.update({"c1": _port("c1", power_w=3.0)}, 0.0)
    assert not shutoff
    assert not events
    _, _, shutoff, events = mgr.update({"c1": _port("c1", power_w=3.0)}, 70.0)
    assert not shutoff
    assert not events

    # Charging ramps up above 5W -> arms low-power cutoff
    _, _, shutoff, _ = mgr.update({"c1": _port("c1", power_w=30.0)}, 80.0)
    assert not shutoff

    # Brief drop below 5W for 20s then recovery -> must NOT shut off
    _, _, shutoff, _ = mgr.update({"c1": _port("c1", power_w=2.5)}, 100.0)
    assert not shutoff
    _, _, shutoff, _ = mgr.update({"c1": _port("c1", power_w=2.5)}, 120.0)
    assert not shutoff
    _, _, shutoff, _ = mgr.update({"c1": _port("c1", power_w=25.0)}, 130.0)
    assert not shutoff

    # Sustained drop below 5W for >= 30s -> triggers shutoff + low_power_shutoff event
    _, _, shutoff, _ = mgr.update({"c1": _port("c1", power_w=2.0)}, 200.0)
    assert not shutoff
    _, _, shutoff, _ = mgr.update({"c1": _port("c1", power_w=2.0)}, 229.0)
    assert not shutoff
    snaps, _, shutoff, events = mgr.update({"c1": _port("c1", power_w=2.0)}, 230.0)
    assert shutoff == ["c1"]
    assert len(events) == 1
    assert events[0].event_type == "low_power_shutoff"
    assert events[0].data["cutoff_w"] == 5.0
    assert snaps["c1"].low_power_cutoff_w == 5.0

    # Persists across dump/load
    restored = EnergyManager()
    restored.load_state(mgr.dump_state())
    assert restored.snapshots()[0]["c1"].low_power_cutoff_w == 5.0


def test_decode_negotiated_protocols_and_0x0b_fallback() -> None:
    # C1 = PD Fixed (7, 27W = 0x1b), C2 = PD PPS (8, 45W = 0x2d)
    word_c1c2 = (0x071B << 16) | 0x082D
    assert decode_negotiated_protocols(word_c1c2, high_port="c1", low_port="c2") == {
        "c1": "pd_fixed",
        "c2": "pd_pps",
    }

    # C3 = UFCS (10), A = QC (3)
    word_c3a = (0x0A1E << 16) | 0x0312
    assert decode_negotiated_protocols(word_c3a, high_port="c3", low_port="a") == {
        "c3": "ufcs",
        "a": "qc",
    }

    # b1=0x0b live observation (9.1V / 1.0A on C1) decodes cleanly as 'pd'
    info = decode_port_info("c1", 1527384833)
    assert info.in_use is True
    assert info.protocol_name == "pd"
    assert info.voltage_v == 9.1
    assert info.current_a == 1.0
