"""DataUpdateCoordinator for the CUKTECH AD1204U charger.

Strategy: push-driven BLE session with periodic reconciliation and an idle lease.

- On first refresh, connect + login + enter the MIOT application session.
- ACK and merge spontaneous property events as soon as they arrive.
- Reconcile all siid=2 properties every ``update_interval`` seconds when pushes
  are quiet.
- Release the connection ``idle_release`` seconds after login or the last explicit
  property write. Scheduled polls do not extend the lease; the next poll reconnects.
"""

from __future__ import annotations

import asyncio
import logging
import time
from collections.abc import Callable
from contextlib import suppress
from dataclasses import dataclass, field
from datetime import timedelta
from typing import Any

from bleak import BleakClient
from bleak.exc import BleakError
from bleak_retry_connector import establish_connection
from homeassistant.components import bluetooth
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .lib.energy import EnergyEvent, EnergyManager, PortEnergySnapshot
from .lib.firmware import FIRMWARE_VERSION_UUID, decode_firmware_version
from .lib.ports import (
    PIID_TO_PORT,
    PORTS,
    PortInfo,
    decode_pdo_caps,
    decode_port_info,
)
from .lib.xiaomi import MiAuthClient
from .lib.xiaomi.auth import MiAuthInvalidTokenError
from .lib.xiaomi.properties import (
    MiotProtocolError,
    PropertyValue,
    get_properties,
    parse_notification,
    set_properties,
    set_property,
)
from .lib.xiaomi.session import MiSession

_LOGGER = logging.getLogger(__name__)

# Hardware countdown piids (siid=2): piid 8 = enable bitmask (bit0=C1..bit3=A),
# piids 9..12 = remaining minutes (u16) per port.
COUNTDOWN_ENABLE_PIID = 0x0008
PORT_COUNTDOWN_PIID: dict[str, int] = {"c1": 9, "c2": 10, "c3": 11, "a": 12}
PORT_BIT_INDEX: dict[str, int] = {"c1": 0, "c2": 1, "c3": 2, "a": 3}

# piid 0x15 (protocol_ctl_extend): Mi Home keeps 0x08 set in C1 & C2 bytes.
PROTOCOL_CTL_KEEP_MASK = 0x0808
ENERGY_SAVE_INTERVAL_S = 300.0


@dataclass
class AD1204UData:
    """Snapshot exposed to entities."""

    ports: dict[str, PortInfo] = field(default_factory=dict)
    total_power_w: float = 0.0
    pdo_caps_w: dict[str, int | None] = field(default_factory=dict)
    scene_mode: int | None = None
    screen_save_time: int | None = None
    device_language: int | None = None
    port_ctl: int | None = None
    protocol_ctl: int | None = None
    protocol_ctl_extend: int | None = None
    usb_a_always_on: bool | None = None
    screenoff_while_idle: bool | None = None
    screen_dir_lock: bool | None = None
    countdown_enable: int | None = None
    countdowns: dict[str, int | None] = field(default_factory=dict)
    energy: dict[str, PortEnergySnapshot] = field(default_factory=dict)
    total_energy_kwh: float = 0.0


class AD1204UCoordinator(DataUpdateCoordinator[AD1204UData]):
    """Own the live BLE+MIOT session, push updates, and reconciliation reads."""

    def __init__(
        self,
        hass: HomeAssistant,
        *,
        config_entry: ConfigEntry[Any],
        address: str,
        token: bytes,
        name: str,
        update_interval: float,
        idle_release: float,
        connection_timeout: float,
        bluez_start_notify: bool,
        energy_store: Any | None = None,
    ) -> None:
        super().__init__(
            hass,
            _LOGGER,
            config_entry=config_entry,
            name=f"ad1204u {address}",
            update_interval=timedelta(seconds=update_interval),
        )
        self.address = address
        self.device_name = name
        self._token = token
        self._idle_release = idle_release
        self._connection_timeout = connection_timeout
        self._bluez_start_notify = bluez_start_notify

        self._client: BleakClient | None = None
        self._connecting_client: BleakClient | None = None
        self._auth: MiAuthClient | None = None
        self._session: MiSession | None = None
        self._connection_generation = 0
        self.firmware_version: str | None = None
        self._lock = asyncio.Lock()
        self._idle_task: asyncio.Task[None] | None = None
        self._disconnect_task: asyncio.Task[None] | None = None
        self._property_values: dict[tuple[int, int], PropertyValue] = {}
        self._pending_notification_values: dict[tuple[int, int], PropertyValue] = {}
        self._baseline_session: MiSession | None = None
        self._notification_publish_pending = False

        self._energy = EnergyManager()
        self._energy_store = energy_store
        self._last_energy_save_ts = 0.0
        self._event_listeners: dict[str, list[Callable[[EnergyEvent], None]]] = {
            p: [] for p in PORTS
        }

    # ------------------------------------------------------------ energy / events
    def _get_energy_manager(self) -> EnergyManager:
        energy = getattr(self, "_energy", None)
        if energy is None:
            energy = EnergyManager()
            self._energy = energy
        return energy

    async def async_load_energy_state(self) -> None:
        """Restore persisted cumulative energy and charge-limit settings."""
        store = getattr(self, "_energy_store", None)
        if store is None:
            return
        try:
            stored = await store.async_load()
        except Exception:  # noqa: BLE001
            _LOGGER.debug("failed to load energy store for %s", self.address, exc_info=True)
            return
        self._get_energy_manager().load_state(stored)

    async def async_save_energy_state(self) -> None:
        """Persist cumulative energy and charge-limit settings."""
        store = getattr(self, "_energy_store", None)
        if store is None:
            return
        self._last_energy_save_ts = time.monotonic()
        try:
            await store.async_save(self._get_energy_manager().dump_state())
        except Exception:  # noqa: BLE001
            _LOGGER.debug("failed to save energy store for %s", self.address, exc_info=True)

    def register_event_listener(
        self, port: str, callback: Callable[[EnergyEvent], None]
    ) -> Callable[[], None]:
        """Subscribe an EventEntity to charging events for ``port``."""
        listeners_map = getattr(self, "_event_listeners", None)
        if listeners_map is None:
            listeners_map = {p: [] for p in PORTS}
            self._event_listeners = listeners_map
        listeners = listeners_map[port]
        listeners.append(callback)

        def _unsub() -> None:
            if callback in listeners:
                listeners.remove(callback)

        return _unsub

    def _apply_energy_tracking(self, snapshot: AD1204UData) -> AD1204UData:
        now = time.monotonic()
        energy_snaps, total_kwh, shutoff_ports, events = self._get_energy_manager().update(
            snapshot.ports, now
        )
        snapshot.energy = energy_snaps
        snapshot.total_energy_kwh = total_kwh

        listeners_map = getattr(self, "_event_listeners", {})
        for event in events:
            for cb in list(listeners_map.get(event.port, ())):
                try:
                    cb(event)
                except Exception:  # noqa: BLE001
                    _LOGGER.debug("event listener error on %s", event.port, exc_info=True)

        for port in shutoff_ports:
            _LOGGER.info(
                "AD1204U %s port %s reached Wh charge limit; turning port off",
                self.address,
                port,
            )
            self.hass.async_create_background_task(
                self._async_limit_shutoff(port),
                name=f"ad1204u_limit_shutoff_{self.address}_{port}",
            )

        store = getattr(self, "_energy_store", None)
        last_save = getattr(self, "_last_energy_save_ts", 0.0)
        if store is not None and (
            events or (now - last_save) >= ENERGY_SAVE_INTERVAL_S
        ):
            self._last_energy_save_ts = now
            self.hass.async_create_background_task(
                self.async_save_energy_state(),
                name=f"ad1204u_energy_save_{self.address}",
            )

        return snapshot

    async def _async_limit_shutoff(self, port: str) -> None:
        try:
            await self.async_set_port_power(port, False)
        except Exception:  # noqa: BLE001
            _LOGGER.warning(
                "AD1204U %s failed to shut off port %s after reaching Wh limit",
                self.address,
                port,
                exc_info=True,
            )

    def _refresh_energy_snapshot(self) -> None:
        """Push updated energy/limit metadata to entities immediately."""
        if self.data is None:
            return
        energy_snaps, total_kwh = self._get_energy_manager().snapshots()
        self.data.energy = energy_snaps
        self.data.total_energy_kwh = total_kwh
        self.async_set_updated_data(self.data)

    async def async_set_charge_limit(self, port: str, limit_wh: float) -> None:
        self._get_energy_manager().set_limit(port, limit_wh)
        await self.async_save_energy_state()
        self._refresh_energy_snapshot()

    async def async_set_charge_limit_mode(self, port: str, mode: str) -> None:
        self._get_energy_manager().set_limit_mode(port, mode)
        await self.async_save_energy_state()
        self._refresh_energy_snapshot()

    # ------------------------------------------------------------ lifecycle
    def _on_disconnect(self, client: BleakClient) -> None:
        """Handle unexpected disconnects."""
        self.hass.loop.call_soon_threadsafe(self._handle_disconnect, client)

    def _handle_disconnect(self, client: BleakClient) -> None:
        """Mark unavailable and clean up a disconnected session on the HA loop."""
        if self._connecting_client is client:
            self._connection_generation += 1
            _LOGGER.debug("AD1204U %s disconnected during setup", self.address)
            return
        if self._client is not client:
            return
        _LOGGER.debug("AD1204U %s disconnected unexpectedly", self.address)
        self._connection_generation += 1
        self._baseline_session = None
        self._notification_publish_pending = False
        self.async_set_update_error(BleakError("Device disconnected unexpectedly"))
        if self._disconnect_task is not None and not self._disconnect_task.done():
            return
        task = self.hass.async_create_background_task(
            self._cleanup_disconnected_client(client),
            name=f"ad1204u_disconnect_{self.address}",
        )
        self._disconnect_task = task
        task.add_done_callback(self._disconnect_cleanup_finished)

    def _handle_session_error(
        self, session: MiSession | None, error: Exception
    ) -> None:
        """Fail and tear down a session whose notification reader stopped."""
        if session is None or self._session is not session:
            return
        client = self._client
        if client is None:
            return
        _LOGGER.debug("AD1204U %s MIOT session failed: %s", self.address, error)
        self._connection_generation += 1
        self._baseline_session = None
        self._notification_publish_pending = False
        self.async_set_update_error(error)
        if self._disconnect_task is not None and not self._disconnect_task.done():
            return
        task = self.hass.async_create_background_task(
            self._cleanup_disconnected_client(client),
            name=f"ad1204u_session_error_{self.address}",
        )
        self._disconnect_task = task
        task.add_done_callback(self._disconnect_cleanup_finished)

    def _disconnect_cleanup_finished(self, task: asyncio.Task[None]) -> None:
        if self._disconnect_task is task:
            self._disconnect_task = None

    async def _cleanup_disconnected_client(self, client: BleakClient) -> None:
        async with self._lock:
            if self._client is client:
                await self._disconnect()

    async def async_shutdown(self) -> None:
        """Stop refreshes and release all BLE resources."""
        await self.async_save_energy_state()
        await super().async_shutdown()

        async with self._lock:
            idle_task = self._idle_task
            self._idle_task = None
            if idle_task is not None and idle_task is not asyncio.current_task():
                idle_task.cancel()
            await self._disconnect()

        if idle_task is not None and idle_task is not asyncio.current_task():
            with suppress(asyncio.CancelledError):
                await idle_task

        disconnect_task = self._disconnect_task
        if (
            disconnect_task is not None
            and disconnect_task is not asyncio.current_task()
        ):
            with suppress(asyncio.CancelledError):
                await disconnect_task

    # ---------------------------------------------------------- connection
    async def _ensure_connected(self) -> MiSession:
        if self._shutdown_requested:
            raise UpdateFailed("Coordinator is shutting down")

        if (
            self._session is not None
            and self._client is not None
            and self._client.is_connected
        ):
            if not self._session.requires_reauthentication:
                return self._session
            _LOGGER.debug(
                "reconnecting %s before MIOT encryption counter reuse",
                self.address,
            )
            await self._disconnect()

        if (
            self._client is not None
            or self._auth is not None
            or self._session is not None
        ):
            await self._disconnect()

        ble_device = bluetooth.async_ble_device_from_address(
            self.hass, self.address, connectable=True
        )
        if ble_device is None:
            raise UpdateFailed(f"{self.address} not currently visible over Bluetooth")

        setup_generation = self._connection_generation
        _LOGGER.debug("connecting to %s", self.address)
        client = await establish_connection(
            BleakClient,
            ble_device,
            self.device_name or self.address,
            max_attempts=3,
            timeout=self._connection_timeout,
            disconnected_callback=self._on_disconnect,
        )
        self._connecting_client = client
        auth: MiAuthClient | None = None
        session: MiSession | None = None
        try:
            if self.firmware_version is None:
                self.firmware_version = await self._read_firmware_version(client)

            backend = getattr(client, "_backend", None)
            if backend is not None and hasattr(backend, "_acquire_mtu"):
                try:
                    await backend._acquire_mtu()
                except Exception:  # noqa: BLE001
                    _LOGGER.debug("_acquire_mtu failed", exc_info=True)

            auth = MiAuthClient(
                client,
                timeout=self._connection_timeout,
                bluez_start_notify=self._bluez_start_notify,
            )
            await auth.subscribe(upnp=False)
            await auth.greet()
            await auth.subscribe_upnp()
            keys = await auth.login(self._token)

            def _on_notification(plaintext: bytes) -> None:
                self._handle_notification(session, plaintext)

            def _on_fatal_error(error: Exception) -> None:
                self._handle_session_error(session, error)

            session = MiSession(
                auth,
                keys,
                timeout=self._connection_timeout,
                notification_callback=_on_notification,
                fatal_error_callback=_on_fatal_error,
            )
            await session.subscribe()
            await session.initialize()
            await asyncio.sleep(0.3)
            if (
                self._shutdown_requested
                or setup_generation != self._connection_generation
                or not client.is_connected
            ):
                raise UpdateFailed("BLE connection changed during setup")
        except BaseException:
            if self._connecting_client is client:
                self._connecting_client = None
            cleanup_task = asyncio.create_task(
                self._cleanup_setup_resources(session, auth, client),
                name=f"ad1204u_failed_setup_{self.address}",
            )
            try:
                await asyncio.shield(cleanup_task)
            except asyncio.CancelledError:
                await cleanup_task
            raise

        self._connecting_client = None
        self._connection_generation += 1
        self._client = client
        self._auth = auth
        self._session = session
        self._arm_idle_release(client)
        _LOGGER.info("AD1204U %s connected + logged in", self.address)
        return session

    async def _cleanup_setup_resources(
        self,
        session: MiSession | None,
        auth: MiAuthClient | None,
        client: BleakClient,
    ) -> None:
        """Release a connection that failed or was cancelled during setup."""
        await self._cleanup_resources(
            (
                ("session", session, "unsubscribe"),
                ("auth", auth, "unsubscribe"),
                ("client", client, "disconnect"),
            ),
            context="after incomplete setup",
        )

    async def _read_firmware_version(self, client: BleakClient) -> str | None:
        """Read the plain GATT firmware-version characteristic, if present."""
        try:
            raw = await client.read_gatt_char(FIRMWARE_VERSION_UUID)
        except Exception:  # noqa: BLE001
            _LOGGER.debug("firmware version read failed", exc_info=True)
            return None
        return decode_firmware_version(raw)

    async def _disconnect(self) -> None:
        session, auth, client = self._session, self._auth, self._client
        if session is not None or auth is not None or client is not None:
            self._connection_generation += 1
        self._session = None
        self._auth = None
        self._client = None
        self._property_values.clear()
        self._pending_notification_values.clear()
        self._baseline_session = None
        self._notification_publish_pending = False
        energy = getattr(self, "_energy", None)
        if energy is not None:
            energy.on_disconnect()
        await self._cleanup_resources(
            (
                ("session", session, "unsubscribe"),
                ("auth", auth, "unsubscribe"),
                ("client", client, "disconnect"),
            ),
        )
        if client is not None:
            _LOGGER.info("AD1204U %s disconnected", self.address)

    async def _cleanup_resources(
        self,
        resources: tuple[tuple[str, Any | None, str], ...],
        *,
        context: str | None = None,
    ) -> None:
        """Best-effort cleanup with a finite timeout for each BLE operation."""
        timeout = min(max(self._connection_timeout, 0.1), 10.0)
        for label, obj, coro_name in resources:
            if obj is None:
                continue
            try:
                async with asyncio.timeout(timeout):
                    await getattr(obj, coro_name)()
            except TimeoutError:
                _LOGGER.warning(
                    "%s.%s() timed out after %.1fs%s",
                    label,
                    coro_name,
                    timeout,
                    f" {context}" if context else "",
                )
            except Exception:  # noqa: BLE001
                _LOGGER.debug(
                    "%s.%s() failed%s",
                    label,
                    coro_name,
                    f" {context}" if context else "",
                    exc_info=True,
                )

    # ------------------------------------------------------------ writes
    async def async_set_property(
        self,
        siid: int,
        piid: int,
        value: int | bool,
        *,
        u16: bool = False,
        u32: bool = False,
    ) -> None:
        """Write a single MIOT property under the same lock as polling."""
        await self.async_set_properties(((siid, piid, value, u16, u32),))

    async def async_set_properties(
        self,
        items: tuple[tuple[int, int, int | bool, bool, bool], ...],
    ) -> None:
        """Write one or more MIOT properties atomically under the BLE lock."""
        async with self._lock:
            try:
                session = await self._ensure_connected()
                client = self._client
                generation = self._connection_generation
                if client is None:
                    raise UpdateFailed("BLE connection disappeared before set")
                if len(items) == 1:
                    siid, piid, value, u16, u32 = items[0]
                    if u16:
                        await set_property(session, siid, piid, value, u16=True)
                    else:
                        await set_property(session, siid, piid, value, u32=u32)
                else:
                    await set_properties(session, items)
                if (
                    self._connection_generation != generation
                    or self._session is not session
                    or self._client is not client
                    or not client.is_connected
                ):
                    raise UpdateFailed("BLE connection changed during set")
            except UpdateFailed:
                await self._disconnect()
                raise
            except MiAuthInvalidTokenError as exc:
                await self._disconnect()
                raise ConfigEntryAuthFailed(
                    "The charger rejected the configured BLE token"
                ) from exc
            except BleakError as exc:
                await self._disconnect()
                raise UpdateFailed(f"BLE error on set: {exc}") from exc
            except Exception as exc:
                await self._disconnect()
                raise UpdateFailed(f"set_property failed: {exc}") from exc
            if self._client is not None:
                self._arm_idle_release(self._client)
        await asyncio.sleep(0.25)
        await self.async_refresh()

    async def async_set_port_power(self, port: str, enabled: bool) -> None:
        """Turn an individual port output on or off via piid 0x10 bitmask."""
        bit = PORT_BIT_INDEX[port]
        current = self.data.port_ctl if self.data and self.data.port_ctl is not None else 0x0F
        new_val = (current | (1 << bit)) if enabled else (current & ~(1 << bit))
        await self.async_set_property(2, 0x0010, new_val)

    async def async_set_protocol_bit(self, bit: int, enabled: bool) -> None:
        """Toggle a per-port fast-charging protocol bit in piid 0x15."""
        if self.data is None or self.data.protocol_ctl_extend is None:
            raise UpdateFailed("Protocol state not loaded yet")
        current = self.data.protocol_ctl_extend
        new_val = (current | (1 << bit)) if enabled else (current & ~(1 << bit))
        new_val |= PROTOCOL_CTL_KEEP_MASK
        await self.async_set_property(2, 0x0015, new_val, u32=True)

    async def async_set_countdown(self, port: str, minutes: int) -> None:
        """Set or clear (0) a hardware power-off countdown timer for ``port``."""
        bit = PORT_BIT_INDEX[port]
        piid = PORT_COUNTDOWN_PIID[port]
        minutes_clamped = max(0, min(1439, int(minutes)))
        mask = (
            self.data.countdown_enable
            if self.data is not None and self.data.countdown_enable is not None
            else 0
        )
        if minutes_clamped > 0:
            mask |= 1 << bit
        else:
            mask &= ~(1 << bit)
        await self.async_set_properties(
            (
                (2, COUNTDOWN_ENABLE_PIID, mask, False, False),
                (2, piid, minutes_clamped, True, False),
            )
        )

    # ----------------------------------------------------------- polling
    async def _async_update_data(self) -> AD1204UData:
        async with self._lock:
            try:
                session = await self._ensure_connected()
                client = self._client
                generation = self._connection_generation
                if client is None:
                    raise UpdateFailed("BLE connection disappeared before refresh")
                self._pending_notification_values.clear()
                values = await get_properties(session)
                if (
                    self._connection_generation != generation
                    or self._session is not session
                    or self._client is not client
                    or not client.is_connected
                ):
                    raise UpdateFailed("BLE connection changed during refresh")
                values.update(self._pending_notification_values)
                self._pending_notification_values.clear()
                self._property_values = values
                self._baseline_session = session
            except UpdateFailed:
                await self._disconnect()
                raise
            except MiAuthInvalidTokenError as exc:
                await self._disconnect()
                raise ConfigEntryAuthFailed(
                    "The charger rejected the configured BLE token"
                ) from exc
            except BleakError as exc:
                await self._disconnect()
                raise UpdateFailed(f"BLE error: {exc}") from exc
            except Exception as exc:
                await self._disconnect()
                raise UpdateFailed(f"{type(exc).__name__}: {exc}") from exc

        return self._apply_energy_tracking(_build_snapshot(values))

    def _handle_notification(
        self, session: MiSession | None, plaintext: bytes
    ) -> None:
        """Merge one app-style property event into the coordinator snapshot."""
        if session is None or self._session is not session:
            return
        try:
            items = parse_notification(plaintext)
        except MiotProtocolError:
            _LOGGER.debug("ignoring unsupported MIOT event: %s", plaintext.hex())
            return

        changed = False
        for item in items:
            if item.status != 0:
                continue
            self._pending_notification_values[item.key] = item
            if self._property_values.get(item.key) != item:
                self._property_values[item.key] = item
                changed = True

        if (
            not changed
            or self._baseline_session is not session
            or self._notification_publish_pending
        ):
            return
        self._notification_publish_pending = True
        self.hass.loop.call_soon(self._publish_notification_update, session)

    def _publish_notification_update(self, session: MiSession) -> None:
        """Publish all events coalesced during the current event-loop turn."""
        self._notification_publish_pending = False
        if self._session is not session or self._baseline_session is not session:
            return
        self.async_set_updated_data(
            self._apply_energy_tracking(_build_snapshot(self._property_values))
        )

    def _arm_idle_release(self, client: BleakClient) -> None:
        """Start a one-shot release timer for the current BLE connection."""
        if self._idle_task is not None and not self._idle_task.done():
            self._idle_task.cancel()
        self._idle_task = None
        if self._idle_release <= 0:
            return
        self._idle_task = self.hass.async_create_background_task(
            self._idle_release_after(client), name=f"ad1204u_idle_{self.address}"
        )

    async def _idle_release_after(self, client: BleakClient) -> None:
        """Release one specific BLE connection after its idle lease expires."""
        try:
            await asyncio.sleep(self._idle_release)
            async with self._lock:
                if self._client is client:
                    _LOGGER.debug(
                        "releasing BLE connection after %.1fs idle lease",
                        self._idle_release,
                    )
                    await self._disconnect()
        finally:
            if self._idle_task is asyncio.current_task():
                self._idle_task = None


def _build_snapshot(values: dict[tuple[int, int], Any]) -> AD1204UData:
    ports: dict[str, PortInfo] = {}
    for piid, port in PIID_TO_PORT.items():
        item = values.get((2, piid))
        if item is None:
            continue
        ports[port] = decode_port_info(port, item.value)

    def _u32(piid: int) -> int | None:
        item = values.get((2, piid))
        return None if item is None else int(item.value)

    def _u8(piid: int) -> int | None:
        item = values.get((2, piid))
        return None if item is None else int(item.value)

    def _bool(piid: int) -> bool | None:
        item = values.get((2, piid))
        return None if item is None else bool(item.value)

    def _u16(piid: int) -> int | None:
        item = values.get((2, piid))
        return None if item is None else int(item.value)

    pdo: dict[str, int | None] = {p: None for p in PORTS}
    c1c2 = _u32(0x11)
    if c1c2 is not None:
        pdo.update(decode_pdo_caps(c1c2, high_port="c1", low_port="c2"))
    c3a = _u32(0x12)
    if c3a is not None:
        pdo.update(decode_pdo_caps(c3a, high_port="c3", low_port="a"))

    countdowns: dict[str, int | None] = {
        port: _u16(piid) for port, piid in PORT_COUNTDOWN_PIID.items()
    }

    total = round(sum(info.power_w for info in ports.values()), 2)
    return AD1204UData(
        ports=ports,
        total_power_w=total,
        pdo_caps_w=pdo,
        scene_mode=_u8(5),
        screen_save_time=_u8(6),
        port_ctl=_u8(0x10),
        protocol_ctl=_u8(0x07),
        protocol_ctl_extend=_u32(0x15),
        device_language=_u8(0x0d),
        usb_a_always_on=_bool(0x0f),
        screenoff_while_idle=_bool(0x13),
        screen_dir_lock=_bool(0x14),
        countdown_enable=_u8(COUNTDOWN_ENABLE_PIID),
        countdowns=countdowns,
    )
