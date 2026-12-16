"""DataUpdateCoordinator for the CUKTECH AD1204U charger."""

from __future__ import annotations

import asyncio
import logging
import time
from collections.abc import Callable, Iterable
from contextlib import suppress
from dataclasses import dataclass, field
from datetime import timedelta
from typing import Any

from bleak import BleakClient
from bleak.exc import BleakError
from bleak_retry_connector import establish_connection
from homeassistant.components import bluetooth
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .const import (
    DEFAULT_MIN_TELEMETRY_INTERVAL,
    DEFAULT_PREFERRED_PROXY_TIMEOUT,
    NO_PREFERRED_PROXY,
    WRITE_CONFIRM_TIMEOUT,
    WRITE_RECONCILE_DELAY,
    WRITE_RESPONSE_GRACE,
    WRITE_RETRY_DELAY,
)
from .lib.energy import EnergyEvent, EnergyManager, PortEnergySnapshot
from .lib.firmware import FIRMWARE_VERSION_UUID, decode_firmware_version
from .lib.ports import (
    PIID_TO_PORT,
    PORTS,
    PortInfo,
    decode_negotiated_protocols,
    decode_pdo_caps,
    decode_port_info,
)
from .lib.xiaomi import MiAuthClient
from .lib.xiaomi.auth import MiAuthInvalidTokenError
from .lib.xiaomi.properties import (
    DEFAULT_READ_TUPLES,
    MiotProtocolError,
    PropertyValue,
    do_action,
    get_properties,
    parse_notification,
    set_properties,
    set_property,
)
from .lib.xiaomi.session import MiSession, MiSessionTimeout
from .proxy import wait_for_preferred_proxy

_LOGGER = logging.getLogger(__name__)

COUNTDOWN_ENABLE_PIID = 0x0008
PORT_COUNTDOWN_PIID: dict[str, int] = {"c1": 9, "c2": 10, "c3": 11, "a": 12}
PORT_BIT_INDEX: dict[str, int] = {"c1": 0, "c2": 1, "c3": 2, "a": 3}

PROTOCOL_CTL_KEEP_MASK = 0x0808
PROTOCOL_CTRL_BITS: dict[str, int] = {"scp": 0, "mipps": 1, "ufcs": 2}
ENERGY_SAVE_INTERVAL_S = 300.0
ADV_RECONNECT_COOLDOWN_S = 10.0


@dataclass
class AD1204UData:
    """Snapshot exposed to entities."""

    ports: dict[str, PortInfo] = field(default_factory=dict)
    total_power_w: float = 0.0
    pdo_caps_w: dict[str, int | None] = field(default_factory=dict)
    protocols: dict[str, str | None] = field(default_factory=dict)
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
        restore_ports_on_reconnect: bool = False,
        preferred_proxy: str = NO_PREFERRED_PROXY,
        preferred_proxy_timeout: float = DEFAULT_PREFERRED_PROXY_TIMEOUT,
        min_telemetry_interval: float = DEFAULT_MIN_TELEMETRY_INTERVAL,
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
        self._reconcile_keys: set[tuple[int, int]] = set()
        self._reconcile_task: asyncio.Task[None] | None = None
        self._property_values: dict[tuple[int, int], PropertyValue] = {}
        self._pending_notification_values: dict[tuple[int, int], PropertyValue] = {}
        self._baseline_session: MiSession | None = None
        self._notification_publish_pending = False
        self._notification_publish_handle: asyncio.TimerHandle | None = None
        self._min_telemetry_interval = max(0.0, float(min_telemetry_interval))
        self._last_publish_ts = 0.0
        self._restore_ports_on_reconnect = restore_ports_on_reconnect
        self._desired_port_ctl: int | None = None
        self._needs_port_restore = False
        self._preferred_proxy = preferred_proxy or NO_PREFERRED_PROXY
        self._preferred_proxy_timeout = preferred_proxy_timeout
        self._idle_released = False
        self._last_adv_reconnect_ts = 0.0
        self._reconnect_task: asyncio.Task[None] | None = None
        self._unsub_bluetooth: Callable[[], None] | None = None

        self._energy = EnergyManager()
        self._energy_store = energy_store
        self._last_energy_save_ts = 0.0
        self._event_listeners: dict[str, list[Callable[[EnergyEvent], None]]] = {
            p: [] for p in PORTS
        }

    def _get_energy_manager(self) -> EnergyManager:
        energy = getattr(self, "_energy", None)
        if energy is None:
            energy = EnergyManager()
            self._energy = energy
        return energy

    async def async_load_energy_state(self) -> None:
        store = getattr(self, "_energy_store", None)
        if store is None:
            return
        try:
            stored = await store.async_load()
        except Exception:  # noqa: BLE001
            _LOGGER.debug("failed to load energy store for %s", self.address, exc_info=True)
            return
        self._get_energy_manager().load_state(stored)
        if isinstance(stored, dict):
            saved_ctl = stored.get("desired_port_ctl")
            if isinstance(saved_ctl, int) and not isinstance(saved_ctl, bool):
                self._desired_port_ctl = saved_ctl & 0x0F
                if getattr(self, "_restore_ports_on_reconnect", False):
                    self._needs_port_restore = True

    async def async_save_energy_state(self) -> None:
        store = getattr(self, "_energy_store", None)
        if store is None:
            return
        self._last_energy_save_ts = time.monotonic()
        payload = self._get_energy_manager().dump_state()
        desired_port_ctl = getattr(self, "_desired_port_ctl", None)
        if desired_port_ctl is not None:
            payload["desired_port_ctl"] = desired_port_ctl & 0x0F
        try:
            await store.async_save(payload)
        except Exception:  # noqa: BLE001
            _LOGGER.debug("failed to save energy store for %s", self.address, exc_info=True)

    def register_event_listener(
        self, port: str, callback: Callable[[EnergyEvent], None]
    ) -> Callable[[], None]:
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
                "AD1204U %s port %s reached shutoff threshold; turning port off",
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
                "AD1204U %s failed to shut off port %s",
                self.address,
                port,
                exc_info=True,
            )

    def _refresh_energy_snapshot(self) -> None:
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

    async def async_set_low_power_cutoff(self, port: str, cutoff_w: float) -> None:
        self._get_energy_manager().set_low_power_cutoff(port, cutoff_w)
        await self.async_save_energy_state()
        self._refresh_energy_snapshot()

    def _on_disconnect(self, client: BleakClient) -> None:
        self.hass.loop.call_soon_threadsafe(self._handle_disconnect, client)

    def _handle_disconnect(self, client: BleakClient) -> None:
        if self._connecting_client is client:
            self._connection_generation += 1
            _LOGGER.debug("AD1204U %s disconnected during setup", self.address)
            return
        if self._client is not client:
            return
        _LOGGER.debug("AD1204U %s disconnected unexpectedly", self.address)
        self._connection_generation += 1
        self._baseline_session = None
        self._cancel_notification_publish()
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
        if session is None or self._session is not session:
            return
        client = self._client
        if client is None:
            return
        _LOGGER.debug("AD1204U %s MIOT session failed: %s", self.address, error)
        self._connection_generation += 1
        self._baseline_session = None
        self._cancel_notification_publish()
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
        unsub_bt = getattr(self, "_unsub_bluetooth", None)
        self._unsub_bluetooth = None
        if unsub_bt is not None:
            unsub_bt()

        self._cancel_notification_publish()
        await self.async_save_energy_state()
        await super().async_shutdown()

        async with self._lock:
            idle_task = self._idle_task
            self._idle_task = None
            if idle_task is not None and idle_task is not asyncio.current_task():
                idle_task.cancel()
            reconnect_task = getattr(self, "_reconnect_task", None)
            self._reconnect_task = None
            if (
                reconnect_task is not None
                and reconnect_task is not asyncio.current_task()
            ):
                reconnect_task.cancel()
            reconcile_task = getattr(self, "_reconcile_task", None)
            self._reconcile_task = None
            reconcile_keys = getattr(self, "_reconcile_keys", None)
            if reconcile_keys is not None:
                reconcile_keys.clear()
            if (
                reconcile_task is not None
                and reconcile_task is not asyncio.current_task()
            ):
                reconcile_task.cancel()
            await self._disconnect()

        if idle_task is not None and idle_task is not asyncio.current_task():
            with suppress(asyncio.CancelledError):
                await idle_task

        if reconnect_task is not None and reconnect_task is not asyncio.current_task():
            with suppress(asyncio.CancelledError):
                await reconnect_task

        if (
            reconcile_task is not None
            and reconcile_task is not asyncio.current_task()
        ):
            with suppress(asyncio.CancelledError):
                await reconcile_task

        disconnect_task = self._disconnect_task
        if (
            disconnect_task is not None
            and disconnect_task is not asyncio.current_task()
        ):
            with suppress(asyncio.CancelledError):
                await disconnect_task

    def async_start_bluetooth_listener(self) -> Callable[[], None]:
        """Subscribe to connectable BLE advertisements for fast reconnect."""
        if getattr(self, "_unsub_bluetooth", None) is None:
            self._unsub_bluetooth = bluetooth.async_register_callback(
                self.hass,
                self._handle_bluetooth_event,
                bluetooth.BluetoothCallbackMatcher(
                    address=self.address,
                    connectable=True,
                ),
                bluetooth.BluetoothScanningMode.PASSIVE,
            )

        def _unsub() -> None:
            unsub = getattr(self, "_unsub_bluetooth", None)
            self._unsub_bluetooth = None
            if unsub is not None:
                unsub()

        return _unsub

    @callback
    def _handle_bluetooth_event(self, _service_info: Any, _change: Any) -> None:
        if (
            self._shutdown_requested
            or getattr(self, "_idle_released", False)
            or (self._client is not None and self._client.is_connected)
            or self._connecting_client is not None
            or self._lock.locked()
        ):
            return
        reconnect_task = getattr(self, "_reconnect_task", None)
        if reconnect_task is not None and not reconnect_task.done():
            return
        now = time.monotonic()
        if (now - getattr(self, "_last_adv_reconnect_ts", 0.0)) < ADV_RECONNECT_COOLDOWN_S:
            return
        self._last_adv_reconnect_ts = now
        _LOGGER.debug(
            "AD1204U %s advertisement received while offline; requesting refresh",
            self.address,
        )
        task = self.hass.async_create_background_task(
            self.async_request_refresh(),
            name=f"ad1204u_adv_reconnect_{self.address}",
        )
        self._reconnect_task = task
        task.add_done_callback(self._reconnect_task_finished)

    def _reconnect_task_finished(self, task: asyncio.Task[None]) -> None:
        if getattr(self, "_reconnect_task", None) is task:
            self._reconnect_task = None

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

        preferred_proxy = getattr(self, "_preferred_proxy", NO_PREFERRED_PROXY)
        if preferred_proxy and preferred_proxy != NO_PREFERRED_PROXY:
            await wait_for_preferred_proxy(
                self.hass,
                self.address,
                self.device_name or self.address,
                preferred_proxy,
                getattr(
                    self,
                    "_preferred_proxy_timeout",
                    DEFAULT_PREFERRED_PROXY_TIMEOUT,
                ),
            )
            if self._shutdown_requested:
                raise UpdateFailed("Coordinator is shutting down")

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
        self._idle_released = False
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
        await self._cleanup_resources(
            (
                ("session", session, "unsubscribe"),
                ("auth", auth, "unsubscribe"),
                ("client", client, "disconnect"),
            ),
            context="after incomplete setup",
        )

    async def _read_firmware_version(self, client: BleakClient) -> str | None:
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
        self._cancel_notification_publish()
        reconcile_keys = getattr(self, "_reconcile_keys", None)
        if reconcile_keys is not None:
            reconcile_keys.clear()
        reconcile_task = getattr(self, "_reconcile_task", None)
        self._reconcile_task = None
        if (
            reconcile_task is not None
            and not reconcile_task.done()
            and reconcile_task is not asyncio.current_task()
        ):
            reconcile_task.cancel()
        energy = getattr(self, "_energy", None)
        if energy is not None:
            energy.on_disconnect()
        if (
            getattr(self, "_restore_ports_on_reconnect", False)
            and getattr(self, "_desired_port_ctl", None) is not None
        ):
            self._needs_port_restore = True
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

    async def async_set_property(
        self,
        siid: int,
        piid: int,
        value: int | bool,
        *,
        u16: bool = False,
        u32: bool = False,
    ) -> None:
        await self.async_set_properties(((siid, piid, value, u16, u32),))

    def _optimistic_property_value(
        self,
        siid: int,
        piid: int,
        value: int | bool,
        *,
        u16: bool = False,
        u32: bool = False,
    ) -> PropertyValue:
        existing = self._property_values.get((siid, piid))
        if existing is not None:
            type_byte = existing.type_byte
            marker = existing.marker
        elif isinstance(value, bool):
            type_byte, marker = 0x01, 0x00
        elif u32:
            type_byte, marker = 0x04, 0x50
        elif u16:
            type_byte, marker = 0x02, 0x30
        else:
            type_byte, marker = 0x01, 0x10
        return PropertyValue(
            siid=siid,
            piid=piid,
            status=0,
            type_byte=type_byte,
            marker=marker,
            value=value,
        )

    def _schedule_reconcile(self, keys: Iterable[tuple[int, int]]) -> None:
        reconcile_keys = getattr(self, "_reconcile_keys", None)
        if reconcile_keys is None:
            reconcile_keys = set()
            self._reconcile_keys = reconcile_keys
        reconcile_keys.update(keys)
        if not reconcile_keys:
            return
        reconcile_task = getattr(self, "_reconcile_task", None)
        if reconcile_task is not None and not reconcile_task.done():
            reconcile_task.cancel()
        self._reconcile_task = self.hass.async_create_background_task(
            self._reconcile_written_properties(),
            name=f"ad1204u_reconcile_{self.address}",
        )

    async def _reconcile_written_properties(self) -> None:
        current_task = asyncio.current_task()
        try:
            await asyncio.sleep(WRITE_RECONCILE_DELAY)
            async with self._lock:
                if (
                    self._shutdown_requested
                    or self._client is None
                    or self._session is None
                    or not self._client.is_connected
                ):
                    return
                reconcile_keys = getattr(self, "_reconcile_keys", set())
                keys = tuple(sorted(reconcile_keys))
                reconcile_keys.clear()
                if not keys:
                    return
                session = self._session
                client = self._client
                generation = self._connection_generation
                try:
                    values = await get_properties(
                        session,
                        tuples=keys,
                        timeout=WRITE_CONFIRM_TIMEOUT,
                    )
                except MiSessionTimeout:
                    _LOGGER.debug(
                        "%s post-write reconcile timed out; reconnecting",
                        self.address,
                    )
                    await self._disconnect()
                    return
                except Exception:  # noqa: BLE001
                    _LOGGER.debug(
                        "%s post-write reconcile read failed",
                        self.address,
                        exc_info=True,
                    )
                    return

                if (
                    self._connection_generation != generation
                    or self._session is not session
                    or self._client is not client
                    or not client.is_connected
                ):
                    return
                self._property_values.update(values)
                if self._baseline_session is None:
                    self._baseline_session = session
                self._last_publish_ts = time.monotonic()
                self.async_set_updated_data(
                    self._apply_energy_tracking(_build_snapshot(self._property_values))
                )
        finally:
            if getattr(self, "_reconcile_task", None) is current_task:
                self._reconcile_task = None

    async def async_set_properties(
        self,
        items: tuple[tuple[int, int, int | bool, bool, bool], ...],
    ) -> None:
        async with self._lock:
            await self._async_set_properties_locked(items)

    async def _async_set_properties_locked(
        self,
        items: tuple[tuple[int, int, int | bool, bool, bool], ...],
    ) -> None:
        try:
            session = await self._ensure_connected()
            client = self._client
            generation = self._connection_generation
            if client is None:
                raise UpdateFailed("BLE connection disappeared before set")
            try:
                if len(items) == 1:
                    siid, piid, value, u16, u32 = items[0]
                    if u16:
                        await set_property(
                            session,
                            siid,
                            piid,
                            value,
                            u16=True,
                            timeout=WRITE_RESPONSE_GRACE,
                        )
                    else:
                        await set_property(
                            session,
                            siid,
                            piid,
                            value,
                            u32=u32,
                            timeout=WRITE_RESPONSE_GRACE,
                        )
                else:
                    await set_properties(
                        session, items, timeout=WRITE_RESPONSE_GRACE
                    )
            except MiSessionTimeout:
                _LOGGER.debug(
                    "%s set_properties transport acknowledged without an "
                    "application response; reconciling asynchronously",
                    self.address,
                )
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

        for siid, piid, value, u16, u32 in items:
            self._property_values[(siid, piid)] = self._optimistic_property_value(
                siid, piid, value, u16=u16, u32=u32
            )
        if self._baseline_session is None:
            self._baseline_session = session
        self._last_publish_ts = time.monotonic()
        self.async_set_updated_data(
            self._apply_energy_tracking(_build_snapshot(self._property_values))
        )
        if self._client is not None:
            self._arm_idle_release(self._client)
        self._schedule_reconcile((siid, piid) for siid, piid, *_ in items)

    async def async_factory_reset(self) -> None:
        """Invoke MIOT factory reset action (siid=2, aiid=1) and schedule refresh."""
        async with self._lock:
            try:
                session = await self._ensure_connected()
                client = self._client
                generation = self._connection_generation
                if client is None:
                    raise UpdateFailed("BLE connection disappeared before reset")
                try:
                    await do_action(session, 2, 1, timeout=WRITE_CONFIRM_TIMEOUT)
                except MiSessionTimeout:
                    _LOGGER.debug(
                        "%s reset action timed out; retrying once", self.address
                    )
                    await asyncio.sleep(WRITE_RETRY_DELAY)
                    await do_action(session, 2, 1, timeout=WRITE_CONFIRM_TIMEOUT)
                if (
                    self._connection_generation != generation
                    or self._session is not session
                    or self._client is not client
                    or not client.is_connected
                ):
                    raise UpdateFailed("BLE connection changed during reset")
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
                raise UpdateFailed(f"BLE error on reset: {exc}") from exc
            except Exception as exc:
                await self._disconnect()
                raise UpdateFailed(f"reset_setting failed: {exc}") from exc
            if self._client is not None:
                self._arm_idle_release(self._client)
            self._schedule_reconcile(DEFAULT_READ_TUPLES)
            self._desired_port_ctl = 0x0F
            self._needs_port_restore = False
            await self.async_save_energy_state()

    async def async_set_port_power(self, port: str, enabled: bool) -> None:
        bit = PORT_BIT_INDEX[port]
        save_needed = False
        async with self._lock:
            has_current = self.data is not None and self.data.port_ctl is not None
            current = self.data.port_ctl if has_current else 0x0F
            new_val = (current | (1 << bit)) if enabled else (current & ~(1 << bit))
            if not (has_current and new_val == current):
                await self._async_set_properties_locked(
                    ((2, 0x0010, new_val, False, False),)
                )
                save_needed = True
            desired = new_val & 0x0F
            if getattr(self, "_desired_port_ctl", None) != desired or getattr(
                self, "_needs_port_restore", False
            ):
                save_needed = True
            self._desired_port_ctl = desired
            self._needs_port_restore = False
        if save_needed:
            await self.async_save_energy_state()

    async def async_set_protocol_gate(self, gate: str, enabled: bool) -> None:
        """Toggle one global protocol gate bit in PIID 7 (protocol_ctl)."""
        if gate not in PROTOCOL_CTRL_BITS:
            raise ValueError(f"unknown protocol gate {gate!r}")
        bit = PROTOCOL_CTRL_BITS[gate]
        async with self._lock:
            has_current = self.data is not None and self.data.protocol_ctl is not None
            current = self.data.protocol_ctl if has_current else 0b111
            new_val = (current | (1 << bit)) if enabled else (current & ~(1 << bit))
            if has_current and new_val == current:
                return
            await self._async_set_properties_locked(
                ((2, 0x0007, new_val, False, False),)
            )

    async def async_set_protocol_bit(self, bit: int, enabled: bool) -> None:
        async with self._lock:
            if self.data is None or self.data.protocol_ctl_extend is None:
                raise UpdateFailed("Protocol state not loaded yet")
            current = self.data.protocol_ctl_extend
            new_val = (current | (1 << bit)) if enabled else (current & ~(1 << bit))
            new_val |= PROTOCOL_CTL_KEEP_MASK
            if new_val == current:
                return
            await self._async_set_properties_locked(
                ((2, 0x0015, new_val, False, True),)
            )

    async def async_set_countdown(self, port: str, minutes: int) -> None:
        bit = PORT_BIT_INDEX[port]
        piid = PORT_COUNTDOWN_PIID[port]
        minutes_clamped = max(0, min(1439, int(minutes)))
        async with self._lock:
            mask = (
                self.data.countdown_enable
                if self.data is not None and self.data.countdown_enable is not None
                else 0
            )
            if minutes_clamped > 0:
                mask |= 1 << bit
            else:
                mask &= ~(1 << bit)
            await self._async_set_properties_locked(
                (
                    (2, COUNTDOWN_ENABLE_PIID, mask, False, False),
                    (2, piid, minutes_clamped, True, False),
                )
            )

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

                port_ctl_item = values.get((2, 0x10))
                if port_ctl_item is not None:
                    actual_mask = int(port_ctl_item.value) & 0x0F
                    desired_mask = getattr(self, "_desired_port_ctl", None)
                    if desired_mask is None:
                        self._desired_port_ctl = actual_mask
                        self._needs_port_restore = False
                        if getattr(self, "_energy_store", None) is not None:
                            self.hass.async_create_background_task(
                                self.async_save_energy_state(),
                                name=f"ad1204u_port_state_save_{self.address}",
                            )
                    elif getattr(self, "_restore_ports_on_reconnect", False) and getattr(
                        self, "_needs_port_restore", False
                    ):
                        self._needs_port_restore = False
                        if actual_mask != desired_mask:
                            _LOGGER.info(
                                "AD1204U %s restoring port states after reconnect: 0x%02x -> 0x%02x",
                                self.address,
                                actual_mask,
                                desired_mask,
                            )
                            try:
                                await set_property(
                                    session,
                                    2,
                                    0x0010,
                                    desired_mask,
                                    timeout=WRITE_RESPONSE_GRACE,
                                )
                            except MiSessionTimeout:
                                _LOGGER.debug(
                                    "%s port restore write acknowledged without app "
                                    "response; reconciling asynchronously",
                                    self.address,
                                )
                            optimistic = self._optimistic_property_value(
                                2, 0x0010, desired_mask, u16=False, u32=False
                            )
                            values[(2, 0x10)] = optimistic
                            self._property_values[(2, 0x10)] = optimistic
                            self._schedule_reconcile(((2, 0x10),))
            except UpdateFailed:
                self._idle_released = False
                await self._disconnect()
                raise
            except MiAuthInvalidTokenError as exc:
                await self._disconnect()
                raise ConfigEntryAuthFailed(
                    "The charger rejected the configured BLE token"
                ) from exc
            except BleakError as exc:
                self._idle_released = False
                await self._disconnect()
                raise UpdateFailed(f"BLE error: {exc}") from exc
            except Exception as exc:
                self._idle_released = False
                await self._disconnect()
                raise UpdateFailed(f"{type(exc).__name__}: {exc}") from exc

        self._last_publish_ts = time.monotonic()
        return self._apply_energy_tracking(_build_snapshot(values))

    def _cancel_notification_publish(self) -> None:
        """Cancel any queued or throttled notification publish callback."""
        handle = getattr(self, "_notification_publish_handle", None)
        self._notification_publish_handle = None
        if handle is not None:
            handle.cancel()
        self._notification_publish_pending = False

    @staticmethod
    def _is_telemetry_only_change(
        prev: PropertyValue | None, curr: PropertyValue
    ) -> bool:
        """Return True if a port update changed only voltage/current."""
        return (
            curr.siid == 2
            and curr.piid in PIID_TO_PORT
            and prev is not None
            and isinstance(prev.value, int)
            and isinstance(curr.value, int)
            and (prev.value & 0xFFFF) == (curr.value & 0xFFFF)
        )

    def _handle_notification(
        self, session: MiSession | None, plaintext: bytes
    ) -> None:
        if session is None or self._session is not session:
            return
        try:
            items = parse_notification(plaintext)
        except MiotProtocolError:
            _LOGGER.debug("ignoring unsupported MIOT event: %s", plaintext.hex())
            return

        changed = False
        immediate = False
        for item in items:
            if item.status != 0:
                continue
            self._pending_notification_values[item.key] = item
            prev = self._property_values.get(item.key)
            if prev != item:
                self._property_values[item.key] = item
                changed = True
                if not self._is_telemetry_only_change(prev, item):
                    immediate = True

        if not changed or self._baseline_session is not session:
            return

        min_interval = getattr(self, "_min_telemetry_interval", 0.0)
        if immediate or min_interval <= 0.0:
            if getattr(self, "_notification_publish_handle", None) is not None:
                self._cancel_notification_publish()
            if self._notification_publish_pending:
                return
            self._notification_publish_pending = True
            self.hass.loop.call_soon(self._publish_notification_update, session)
            return

        if self._notification_publish_pending:
            return

        remaining = min_interval - (
            time.monotonic() - getattr(self, "_last_publish_ts", 0.0)
        )
        self._notification_publish_pending = True
        if remaining <= 0.0:
            self.hass.loop.call_soon(self._publish_notification_update, session)
        else:
            self._notification_publish_handle = self.hass.loop.call_later(
                remaining, self._publish_notification_update, session
            )

    def _publish_notification_update(self, session: MiSession) -> None:
        self._notification_publish_pending = False
        self._notification_publish_handle = None
        if self._session is not session or self._baseline_session is not session:
            return
        self._last_publish_ts = time.monotonic()
        self.async_set_updated_data(
            self._apply_energy_tracking(_build_snapshot(self._property_values))
        )

    def _arm_idle_release(self, client: BleakClient) -> None:
        if self._idle_task is not None and not self._idle_task.done():
            self._idle_task.cancel()
        self._idle_task = None
        if self._idle_release <= 0:
            return
        self._idle_task = self.hass.async_create_background_task(
            self._idle_release_after(client), name=f"ad1204u_idle_{self.address}"
        )

    async def _idle_release_after(self, client: BleakClient) -> None:
        try:
            await asyncio.sleep(self._idle_release)
            async with self._lock:
                if self._client is client:
                    _LOGGER.debug(
                        "releasing BLE connection after %.1fs idle lease",
                        self._idle_release,
                    )
                    self._idle_released = True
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
    protocols: dict[str, str | None] = {p: None for p in PORTS}
    c1c2 = _u32(0x11)
    if c1c2 is not None:
        pdo.update(decode_pdo_caps(c1c2, high_port="c1", low_port="c2"))
        protocols.update(
            decode_negotiated_protocols(c1c2, high_port="c1", low_port="c2")
        )
    c3a = _u32(0x12)
    if c3a is not None:
        pdo.update(decode_pdo_caps(c3a, high_port="c3", low_port="a"))
        protocols.update(
            decode_negotiated_protocols(c3a, high_port="c3", low_port="a")
        )

    countdowns: dict[str, int | None] = {
        port: _u16(piid) for port, piid in PORT_COUNTDOWN_PIID.items()
    }

    total = round(sum(info.power_w for info in ports.values()), 2)
    return AD1204UData(
        ports=ports,
        total_power_w=total,
        pdo_caps_w=pdo,
        protocols=protocols,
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
