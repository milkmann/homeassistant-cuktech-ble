"""Unit tests for v1.2.0b1 BLE transport hardening and parity features."""

from __future__ import annotations

import asyncio
import sys
import types
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest
from cryptography.hazmat.primitives.ciphers.aead import AESCCM

from cuktech_ble.ports import C3_MERGED_STATUS, decode_port_info
from cuktech_ble.xiaomi.auth import MiAuthClient, MiSessionKeys
from cuktech_ble.xiaomi.properties import (
    ACTION_RESPONSE_METHOD,
    MiotProtocolError,
    do_action,
    encode_do_action,
    parse_action_response,
)
from cuktech_ble.xiaomi.session import (
    MIOT_NOTIFY_UUID,
    MiSession,
    MiSessionError,
    MiSessionTimeout,
    mible_v1_nonce,
)

KEYS = MiSessionKeys(
    dev_key=bytes.fromhex("00112233445566778899aabbccddeeff"),
    app_key=bytes.fromhex("ffeeddccbbaa99887766554433221100"),
    dev_iv=bytes.fromhex("10203040"),
    app_iv=bytes.fromhex("50607080"),
)


class _FakeClient:
    def __init__(self) -> None:
        self.handlers: dict[str, object] = {}
        self.is_connected = True
        self.disconnected = False

    async def start_notify(self, uuid: str, callback: object, **_: object) -> None:
        self.handlers[uuid] = callback

    async def stop_notify(self, uuid: str) -> None:
        self.handlers.pop(uuid, None)

    async def disconnect(self) -> None:
        self.disconnected = True
        self.is_connected = False

    def emit(self, uuid: str, data: bytes) -> None:
        cb = self.handlers[uuid]
        cb(uuid, bytearray(data))  # type: ignore[operator]


class _FakeAuth:
    def __init__(self) -> None:
        self._client = _FakeClient()
        self._start_kwargs: dict[str, object] = {}
        self.writes: list[tuple[str, bytes]] = []

    async def _write(self, uuid: str, data: bytes) -> None:
        self.writes.append((uuid, bytes(data)))

    async def unsubscribe(self) -> None:
        return None


def _inline(plaintext: bytes, counter: int) -> bytes:
    ciphertext = AESCCM(KEYS.dev_key, tag_length=4).encrypt(
        mible_v1_nonce(KEYS.dev_iv, counter), plaintext, None
    )
    return b"\x00\x00\x02\x00" + counter.to_bytes(2, "little") + ciphertext


def _install_ha_stubs(monkeypatch: pytest.MonkeyPatch) -> types.ModuleType:
    """Install minimal Home Assistant stubs to import integration coordinator directly."""
    root = Path(__file__).resolve().parent.parent
    if str(root) not in sys.path:
        monkeypatch.syspath_prepend(str(root))

    ha = types.ModuleType("homeassistant")
    components = types.ModuleType("homeassistant.components")
    bluetooth = types.ModuleType("homeassistant.components.bluetooth")
    bluetooth.async_ble_device_from_address = lambda *a, **kw: None  # type: ignore[attr-defined]
    bluetooth.BluetoothCallbackMatcher = lambda **kw: kw  # type: ignore[attr-defined]
    bluetooth.BluetoothScanningMode = SimpleNamespace(  # type: ignore[attr-defined]
        PASSIVE="passive", ACTIVE="active"
    )
    bluetooth.async_register_callback = lambda hass, cb, matcher, mode: (lambda: None)  # type: ignore[attr-defined]
    bluetooth.async_current_scanners = lambda hass: []  # type: ignore[attr-defined]
    bluetooth.async_scanner_devices_by_address = lambda hass, address, connectable=True: []  # type: ignore[attr-defined]
    config_entries = types.ModuleType("homeassistant.config_entries")

    class _ConfigEntry:
        def __class_getitem__(cls, _item: object) -> type[_ConfigEntry]:
            return cls

    config_entries.ConfigEntry = _ConfigEntry  # type: ignore[attr-defined]
    core = types.ModuleType("homeassistant.core")

    class _HomeAssistant:
        pass

    core.HomeAssistant = _HomeAssistant  # type: ignore[attr-defined]
    core.callback = lambda fn: fn  # type: ignore[attr-defined]
    exceptions = types.ModuleType("homeassistant.exceptions")

    class _ConfigEntryAuthFailed(Exception):
        pass

    exceptions.ConfigEntryAuthFailed = _ConfigEntryAuthFailed  # type: ignore[attr-defined]
    helpers = types.ModuleType("homeassistant.helpers")
    update_coordinator = types.ModuleType("homeassistant.helpers.update_coordinator")

    class _UpdateFailed(Exception):
        pass

    class _DataUpdateCoordinator:
        def __class_getitem__(cls, _item: object) -> type[_DataUpdateCoordinator]:
            return cls

        def __init__(self, hass: object, logger: object, **_: object) -> None:
            self.hass = hass
            self.logger = logger
            self.data = None
            self._shutdown_requested = False

        def async_set_updated_data(self, data: object) -> None:
            self.data = data

        def async_set_update_error(self, _err: object) -> None:
            return None

        async def async_request_refresh(self) -> None:
            return None

        async def async_shutdown(self) -> None:
            self._shutdown_requested = True

    update_coordinator.DataUpdateCoordinator = _DataUpdateCoordinator  # type: ignore[attr-defined]
    update_coordinator.UpdateFailed = _UpdateFailed  # type: ignore[attr-defined]

    bleak = types.ModuleType("bleak")
    bleak.BleakClient = object  # type: ignore[attr-defined]
    bleak_exc = types.ModuleType("bleak.exc")

    class _BleakError(Exception):
        pass

    bleak_exc.BleakError = _BleakError  # type: ignore[attr-defined]
    bleak_retry = types.ModuleType("bleak_retry_connector")
    bleak_retry.establish_connection = lambda *a, **kw: None  # type: ignore[attr-defined]

    pkg = types.ModuleType("custom_components.cuktech_ble")
    pkg.__path__ = [str(root / "custom_components" / "cuktech_ble")]

    for name, mod in {
        "homeassistant": ha,
        "homeassistant.components": components,
        "homeassistant.components.bluetooth": bluetooth,
        "homeassistant.config_entries": config_entries,
        "homeassistant.core": core,
        "homeassistant.exceptions": exceptions,
        "homeassistant.helpers": helpers,
        "homeassistant.helpers.update_coordinator": update_coordinator,
        "bleak": bleak,
        "bleak.exc": bleak_exc,
        "bleak_retry_connector": bleak_retry,
        "custom_components": types.ModuleType("custom_components"),
        "custom_components.cuktech_ble": pkg,
    }.items():
        monkeypatch.setitem(sys.modules, name, mod)

    # Clear cached submodules if loaded previously so they bind to stubs cleanly.
    for mod_name in list(sys.modules):
        if mod_name.startswith("custom_components.cuktech_ble."):
            monkeypatch.delitem(sys.modules, mod_name, raising=False)

    import importlib

    return importlib.import_module("custom_components.cuktech_ble.coordinator")


def test_encode_parse_and_do_action() -> None:
    req = encode_do_action(0x0012, 2, 1)
    assert req == bytes.fromhex("0a 20 12 00 05 01 02 01 00 00")

    resp = bytes.fromhex("0b 20 12 00 06 01 02 01 00 00 00")
    assert parse_action_response(resp) == [(2, 1, 0)]
    assert resp[4] == ACTION_RESPONSE_METHOD

    bad_resp = bytes.fromhex("0b 20 12 00 06 01 02 01 00 01 00")
    with pytest.raises(MiotProtocolError, match="failed with status 0x0001"):
        asyncio.run(_run_do_action(bad_resp))

    asyncio.run(_run_do_action(resp))


async def _run_do_action(reply: bytes) -> None:
    auth = _FakeAuth()
    session = MiSession(auth, KEYS, timeout=0.25)
    await session.subscribe()

    async def fake_send(_ciphertext: bytes, _counter: int) -> None:
        auth._client.emit(MIOT_NOTIFY_UUID, _inline(reply, 1))

    session._send_encrypted = fake_send  # type: ignore[method-assign]
    try:
        await do_action(session, 2, 1, seq=0x0012, timeout=0.2)
    finally:
        await session.unsubscribe()


def test_session_timeout_is_subclass_and_respects_override() -> None:
    assert issubclass(MiSessionTimeout, MiSessionError)

    async def run() -> None:
        auth = _FakeAuth()
        session = MiSession(auth, KEYS, timeout=5.0)
        await session.subscribe()

        async def fake_send(_ciphertext: bytes, _counter: int) -> None:
            return None

        session._send_encrypted = fake_send  # type: ignore[method-assign]
        try:
            with pytest.raises(MiSessionTimeout):
                await session.send_request(
                    bytes.fromhex("0c 20 10 00 00 01 02 10 00 01 10 0f"),
                    timeout=0.03,
                )
        finally:
            await session.unsubscribe()

    asyncio.run(run())


def test_c3_merged_status_byte_decoded() -> None:
    # b0 = 0x11 (C3+A merged), b1 = 0x0a (pd_fixed), b2 = 15 (1.5A), b3 = 90 (9.0V)
    raw = (90 << 24) | (15 << 16) | (0x0A << 8) | C3_MERGED_STATUS
    info = decode_port_info("c3", raw)
    assert info.status_byte == C3_MERGED_STATUS
    assert info.in_use is True
    assert info.to_dict()["status_byte"] == C3_MERGED_STATUS


def test_coordinator_optimistic_write_grace_reconcile_and_timeout_reconnect(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    coord_mod = _install_ha_stubs(monkeypatch)
    AD1204UCoordinator = coord_mod.AD1204UCoordinator

    async def run() -> None:
        created_tasks: list[asyncio.Task[object]] = []

        def _create_bg(coro: object, *, name: str | None = None) -> asyncio.Task[object]:
            task = asyncio.create_task(coro, name=name)  # type: ignore[arg-type]
            created_tasks.append(task)
            return task

        hass = SimpleNamespace(
            loop=asyncio.get_running_loop(),
            async_create_background_task=_create_bg,
        )
        coord = AD1204UCoordinator(
            hass,
            config_entry=SimpleNamespace(entry_id="e1"),
            address="AA:BB:CC:DD:EE:FF",
            token=b"\x01" * 12,
            name="AD1204U",
            update_interval=30.0,
            idle_release=0.0,
            connection_timeout=5.0,
            bluez_start_notify=False,
        )
        fake_client = _FakeClient()
        fake_session = SimpleNamespace(requires_reauthentication=False)
        coord._client = fake_client
        coord._session = fake_session
        coord._property_values[(2, 0x10)] = coord_mod.PropertyValue(
            2, 0x10, 0, 0x01, 0x10, 0x0F
        )
        coord.data = coord_mod._build_snapshot(coord._property_values)

        monkeypatch.setattr(coord_mod, "WRITE_RECONCILE_DELAY", 0.02)
        monkeypatch.setattr(coord_mod, "WRITE_RESPONSE_GRACE", 0.02)
        monkeypatch.setattr(coord_mod, "WRITE_CONFIRM_TIMEOUT", 0.05)

        # Simulate transport-acknowledged write without app response (MiSessionTimeout).
        async def _timeout_set(*_a: object, **_kw: object) -> None:
            raise coord_mod.MiSessionTimeout("no 0b20 echo")

        reconcile_mock = AsyncMock(
            return_value={(2, 0x10): coord_mod.PropertyValue(2, 0x10, 0, 0x01, 0x10, 0x0E)}
        )
        monkeypatch.setattr(coord_mod, "set_property", _timeout_set)
        monkeypatch.setattr(coord_mod, "get_properties", reconcile_mock)

        await coord.async_set_port_power("c1", False)
        assert coord.data.port_ctl == 0x0E
        assert fake_client.is_connected is True

        await asyncio.sleep(0.05)
        reconcile_mock.assert_awaited_once()
        assert reconcile_mock.await_args.kwargs["tuples"] == ((2, 0x10),)

        # Now verify reconcile timeout triggers clean disconnect.
        async def _timeout_get(*_a: object, **_kw: object) -> dict[object, object]:
            raise coord_mod.MiSessionTimeout("reconcile timeout")

        monkeypatch.setattr(coord_mod, "set_property", AsyncMock())
        monkeypatch.setattr(coord_mod, "get_properties", _timeout_get)

        await coord.async_set_port_power("c1", True)
        assert coord.data.port_ctl == 0x0F
        await asyncio.sleep(0.05)
        assert fake_client.disconnected is True

        for t in created_tasks:
            if not t.done():
                t.cancel()
        await asyncio.gather(*created_tasks, return_exceptions=True)

    asyncio.run(run())


def test_coordinator_protocol_gate_and_factory_reset(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    coord_mod = _install_ha_stubs(monkeypatch)
    AD1204UCoordinator = coord_mod.AD1204UCoordinator

    async def run() -> None:
        hass = SimpleNamespace(
            loop=asyncio.get_running_loop(),
            async_create_background_task=lambda coro, *, name=None: asyncio.create_task(
                coro, name=name
            ),
        )
        coord = AD1204UCoordinator(
            hass,
            config_entry=SimpleNamespace(entry_id="e1"),
            address="AA:BB:CC:DD:EE:FF",
            token=b"\x01" * 12,
            name="AD1204U",
            update_interval=30.0,
            idle_release=0.0,
            connection_timeout=5.0,
            bluez_start_notify=False,
        )
        coord._client = _FakeClient()
        coord._session = SimpleNamespace(requires_reauthentication=False)
        coord._property_values[(2, 0x07)] = coord_mod.PropertyValue(
            2, 0x07, 0, 0x01, 0x10, 0b111
        )
        coord.data = coord_mod._build_snapshot(coord._property_values)

        monkeypatch.setattr(coord_mod, "WRITE_RECONCILE_DELAY", 10.0)
        set_mock = AsyncMock()
        monkeypatch.setattr(coord_mod, "set_property", set_mock)

        # Turn off UFCS gate (bit 2): 0b111 -> 0b011
        await coord.async_set_protocol_gate("ufcs", False)
        assert coord.data.protocol_ctl == 0b011
        set_mock.assert_awaited_once()
        assert set_mock.await_args.args[1:4] == (2, 0x0007, 0b011)

        # Factory reset sends do_action(session, 2, 1) and queues full reconcile
        action_mock = AsyncMock()
        monkeypatch.setattr(coord_mod, "do_action", action_mock)
        await coord.async_factory_reset()
        action_mock.assert_awaited_once()
        assert action_mock.await_args.args[1:3] == (2, 1)

        await coord.async_shutdown()

    asyncio.run(run())


def test_coordinator_restore_ports_on_reconnect_enabled(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    coord_mod = _install_ha_stubs(monkeypatch)
    AD1204UCoordinator = coord_mod.AD1204UCoordinator

    async def run() -> None:
        created_tasks: list[asyncio.Task[object]] = []

        def _create_bg(coro: object, *, name: str | None = None) -> asyncio.Task[object]:
            task = asyncio.create_task(coro, name=name)  # type: ignore[arg-type]
            created_tasks.append(task)
            return task

        hass = SimpleNamespace(
            loop=asyncio.get_running_loop(),
            async_create_background_task=_create_bg,
        )

        saved_payloads: list[dict[str, object]] = []

        class _FakeStore:
            def __init__(self, initial: dict[str, object] | None = None) -> None:
                self._data = initial

            async def async_load(self) -> dict[str, object] | None:
                return self._data

            async def async_save(self, payload: dict[str, object]) -> None:
                saved_payloads.append(payload)
                self._data = payload

        store = _FakeStore()
        coord = AD1204UCoordinator(
            hass,
            config_entry=SimpleNamespace(entry_id="e1"),
            address="AA:BB:CC:DD:EE:FF",
            token=b"\x01" * 12,
            name="AD1204U",
            update_interval=30.0,
            idle_release=0.0,
            connection_timeout=5.0,
            bluez_start_notify=False,
            energy_store=store,
            restore_ports_on_reconnect=True,
        )
        fake_client = _FakeClient()
        fake_session = SimpleNamespace(requires_reauthentication=False)
        coord._client = fake_client
        coord._session = fake_session
        coord._property_values[(2, 0x10)] = coord_mod.PropertyValue(
            2, 0x10, 0, 0x01, 0x10, 0x0F
        )
        coord.data = coord_mod._build_snapshot(coord._property_values)

        monkeypatch.setattr(coord_mod, "WRITE_RECONCILE_DELAY", 10.0)
        set_mock = AsyncMock()
        monkeypatch.setattr(coord_mod, "set_property", set_mock)

        # User disables C1 and USB-A -> desired_port_ctl = 0x06 (0b0110)
        await coord.async_set_port_power("c1", False)
        await coord.async_set_port_power("a", False)
        assert coord._desired_port_ctl == 0x06
        assert saved_payloads[-1]["desired_port_ctl"] == 0x06

        # Simulate reload from store + power loss reconnect where charger reports 0x0F (all on).
        coord2 = AD1204UCoordinator(
            hass,
            config_entry=SimpleNamespace(entry_id="e1"),
            address="AA:BB:CC:DD:EE:FF",
            token=b"\x01" * 12,
            name="AD1204U",
            update_interval=30.0,
            idle_release=0.0,
            connection_timeout=5.0,
            bluez_start_notify=False,
            energy_store=store,
            restore_ports_on_reconnect=True,
        )
        await coord2.async_load_energy_state()
        assert coord2._desired_port_ctl == 0x06
        assert coord2._needs_port_restore is True

        fake_client2 = _FakeClient()
        fake_session2 = SimpleNamespace(requires_reauthentication=False)
        coord2._client = fake_client2
        coord2._session = fake_session2
        monkeypatch.setattr(coord2, "_ensure_connected", AsyncMock(return_value=fake_session2))
        monkeypatch.setattr(
            coord_mod,
            "get_properties",
            AsyncMock(
                side_effect=lambda *_a, **_kw: {
                    (2, 0x10): coord_mod.PropertyValue(2, 0x10, 0, 0x01, 0x10, 0x0F)
                }
            ),
        )
        set_restore_mock = AsyncMock()
        monkeypatch.setattr(coord_mod, "set_property", set_restore_mock)

        snap = await coord2._async_update_data()
        assert snap.port_ctl == 0x06
        assert coord2._needs_port_restore is False
        set_restore_mock.assert_awaited_once()
        assert set_restore_mock.await_args.args[1:4] == (2, 0x0010, 0x06)

        # Simulate another disconnect + reconnect: _needs_port_restore flips back True.
        await coord2._disconnect()
        assert coord2._needs_port_restore is True
        coord2._client = fake_client2
        coord2._session = fake_session2
        fake_client2.is_connected = True
        set_restore_mock.reset_mock()
        snap2 = await coord2._async_update_data()
        assert snap2.port_ctl == 0x06
        set_restore_mock.assert_awaited_once()

        for t in created_tasks:
            if not t.done():
                t.cancel()
        await asyncio.gather(*created_tasks, return_exceptions=True)

    asyncio.run(run())


def test_coordinator_restore_ports_on_reconnect_disabled(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    coord_mod = _install_ha_stubs(monkeypatch)
    AD1204UCoordinator = coord_mod.AD1204UCoordinator

    async def run() -> None:
        hass = SimpleNamespace(
            loop=asyncio.get_running_loop(),
            async_create_background_task=lambda coro, *, name=None: asyncio.create_task(
                coro, name=name
            ),
        )

        class _FakeStore:
            async def async_load(self) -> dict[str, object]:
                return {"desired_port_ctl": 0x06}

            async def async_save(self, _payload: dict[str, object]) -> None:
                return None

        coord = AD1204UCoordinator(
            hass,
            config_entry=SimpleNamespace(entry_id="e1"),
            address="AA:BB:CC:DD:EE:FF",
            token=b"\x01" * 12,
            name="AD1204U",
            update_interval=30.0,
            idle_release=0.0,
            connection_timeout=5.0,
            bluez_start_notify=False,
            energy_store=_FakeStore(),
            restore_ports_on_reconnect=False,
        )
        await coord.async_load_energy_state()
        assert coord._desired_port_ctl == 0x06
        assert coord._needs_port_restore is False

        fake_client = _FakeClient()
        fake_session = SimpleNamespace(requires_reauthentication=False)
        coord._client = fake_client
        coord._session = fake_session
        monkeypatch.setattr(coord, "_ensure_connected", AsyncMock(return_value=fake_session))
        monkeypatch.setattr(
            coord_mod,
            "get_properties",
            AsyncMock(
                side_effect=lambda *_a, **_kw: {
                    (2, 0x10): coord_mod.PropertyValue(2, 0x10, 0, 0x01, 0x10, 0x0F)
                }
            ),
        )
        set_mock = AsyncMock()
        monkeypatch.setattr(coord_mod, "set_property", set_mock)

        snap = await coord._async_update_data()
        assert snap.port_ctl == 0x0F
        set_mock.assert_not_awaited()

        await coord.async_shutdown()

    asyncio.run(run())


def test_advertisement_triggers_fast_reconnect_with_cooldown(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    coord_mod = _install_ha_stubs(monkeypatch)
    AD1204UCoordinator = coord_mod.AD1204UCoordinator

    registered: list[object] = []
    unsub_calls = 0

    def fake_register(_hass: object, cb: object, _matcher: object, _mode: object):
        registered.append(cb)

        def _unsub() -> None:
            nonlocal unsub_calls
            unsub_calls += 1

        return _unsub

    monkeypatch.setattr(coord_mod.bluetooth, "async_register_callback", fake_register)

    async def run() -> None:
        created_tasks: list[asyncio.Task[None]] = []

        def _bg_task(coro: object, *, name: str | None = None) -> asyncio.Task[None]:
            t = asyncio.create_task(coro, name=name)  # type: ignore[arg-type]
            created_tasks.append(t)
            return t

        hass = SimpleNamespace(
            loop=asyncio.get_running_loop(),
            async_create_background_task=_bg_task,
        )
        coord = AD1204UCoordinator(
            hass,
            config_entry=SimpleNamespace(entry_id="e1"),
            address="AA:BB:CC:DD:EE:FF",
            token=b"\x01" * 12,
            name="AD1204U",
            update_interval=120.0,
            idle_release=0.0,
            connection_timeout=5.0,
            bluez_start_notify=False,
        )
        refresh_mock = AsyncMock()
        monkeypatch.setattr(coord, "async_request_refresh", refresh_mock)

        unsub = coord.async_start_bluetooth_listener()
        assert len(registered) == 1
        adv_cb = registered[0]

        # Connected client ignores advertisements completely.
        connected_client = _FakeClient()
        connected_client.is_connected = True
        coord._client = connected_client
        adv_cb(None, None)  # type: ignore[operator]
        await asyncio.sleep(0)
        assert refresh_mock.await_count == 0

        # Disconnected: first advertisement immediately requests a refresh.
        coord._client = None
        adv_cb(None, None)  # type: ignore[operator]
        await asyncio.gather(*created_tasks)
        created_tasks.clear()
        assert refresh_mock.await_count == 1

        # Within cooldown window: ignored.
        adv_cb(None, None)  # type: ignore[operator]
        await asyncio.sleep(0)
        assert refresh_mock.await_count == 1

        # After cooldown window expires: triggers again.
        coord._last_adv_reconnect_ts -= coord_mod.ADV_RECONNECT_COOLDOWN_S + 1.0
        adv_cb(None, None)  # type: ignore[operator]
        await asyncio.gather(*created_tasks)
        created_tasks.clear()
        assert refresh_mock.await_count == 2

        unsub()
        unsub()  # Idempotent.
        assert unsub_calls == 1
        await coord.async_shutdown()

    asyncio.run(run())


def test_advertisement_respects_idle_release_until_failed_refresh(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    coord_mod = _install_ha_stubs(monkeypatch)
    AD1204UCoordinator = coord_mod.AD1204UCoordinator

    async def run() -> None:
        created_tasks: list[asyncio.Task[None]] = []

        def _bg_task(coro: object, *, name: str | None = None) -> asyncio.Task[None]:
            t = asyncio.create_task(coro, name=name)  # type: ignore[arg-type]
            created_tasks.append(t)
            return t

        hass = SimpleNamespace(
            loop=asyncio.get_running_loop(),
            async_create_background_task=_bg_task,
        )
        coord = AD1204UCoordinator(
            hass,
            config_entry=SimpleNamespace(entry_id="e1"),
            address="AA:BB:CC:DD:EE:FF",
            token=b"\x01" * 12,
            name="AD1204U",
            update_interval=120.0,
            idle_release=0.01,
            connection_timeout=5.0,
            bluez_start_notify=False,
        )
        refresh_mock = AsyncMock()
        monkeypatch.setattr(coord, "async_request_refresh", refresh_mock)

        client = _FakeClient()
        coord._client = client
        coord._session = SimpleNamespace(requires_reauthentication=False)
        await coord._idle_release_after(client)
        assert coord._idle_released is True

        # Advertisement after intentional idle release must not reconnect.
        coord._handle_bluetooth_event(None, None)
        await asyncio.sleep(0)
        assert refresh_mock.await_count == 0

        # If a scheduled refresh then fails (e.g. charger unplugged), _idle_released clears.
        monkeypatch.setattr(
            coord,
            "_ensure_connected",
            AsyncMock(side_effect=coord_mod.UpdateFailed("offline")),
        )
        with pytest.raises(coord_mod.UpdateFailed):
            await coord._async_update_data()
        assert coord._idle_released is False

        # Once charger advertises again, reconnect triggers immediately.
        coord._last_adv_reconnect_ts -= coord_mod.ADV_RECONNECT_COOLDOWN_S + 1.0
        coord._handle_bluetooth_event(None, None)
        await asyncio.gather(*created_tasks)
        assert refresh_mock.await_count == 1

        await coord.async_shutdown()

    asyncio.run(run())


def test_unsubscribe_skips_stop_notify_when_disconnected() -> None:
    async def run() -> None:
        client = _FakeClient()
        stop_mock = AsyncMock()
        client.stop_notify = stop_mock  # type: ignore[method-assign]

        auth = MiAuthClient(client, timeout=0.5)
        auth._upnp_sub = True
        auth._avdtp_sub = True
        auth._subscribed = True
        client.is_connected = False

        await auth.unsubscribe()
        stop_mock.assert_not_awaited()
        assert auth._upnp_sub is False
        assert auth._avdtp_sub is False
        assert auth._subscribed is False

        session_auth = _FakeAuth()
        session_stop_mock = AsyncMock()
        session_auth._client.stop_notify = session_stop_mock  # type: ignore[method-assign]
        session = MiSession(session_auth, KEYS, timeout=0.5)
        await session.subscribe()
        assert session._reader_task is not None

        session_auth._client.is_connected = False
        await session.unsubscribe()
        session_stop_mock.assert_not_awaited()
        assert session._response_sub is False
        assert session._control_sub is False
        assert session._reader_task is None
        assert session._closing is True

    asyncio.run(run())


def test_connectable_proxies_and_best_connection_path(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    _install_ha_stubs(monkeypatch)
    import importlib

    proxy_mod = importlib.import_module("custom_components.cuktech_ble.proxy")

    scanners = [
        SimpleNamespace(source="hci0", name="NUC BlueZ", connectable=True),
        SimpleNamespace(source="esp-passive", name="ESP Passive", connectable=False),
        SimpleNamespace(source="esp-living", name="", connectable=True),
    ]
    monkeypatch.setattr(
        proxy_mod.bluetooth, "async_current_scanners", lambda _hass: scanners
    )
    assert proxy_mod.connectable_proxies(SimpleNamespace()) == {
        "hci0": "NUC BlueZ",
        "esp-living": "esp-living",
    }

    def _make_dev(source: str, rssi: int, free_slots: int, score: int) -> object:
        scanner = SimpleNamespace(
            source=source,
            name=source,
            connector=None,
            get_allocations=lambda: SimpleNamespace(free=free_slots),
        )
        return SimpleNamespace(
            scanner=scanner,
            advertisement=SimpleNamespace(rssi=rssi),
            score_connection_path=lambda _diff: score,
        )

    # Saturated proxy (free=0) is skipped in favor of next best path with free slots.
    full_hci0 = _make_dev("hci0", -55, free_slots=0, score=90)
    free_esp = _make_dev("esp-living", -65, free_slots=2, score=80)
    low_esp = _make_dev("esp-hall", -80, free_slots=3, score=40)
    best = proxy_mod._best_connection_path([low_esp, full_hci0, free_esp])
    assert best is free_esp
    assert proxy_mod._best_connection_path([]) is None


def test_wait_for_preferred_proxy_waits_then_falls_back(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    _install_ha_stubs(monkeypatch)
    import importlib

    proxy_mod = importlib.import_module("custom_components.cuktech_ble.proxy")
    monkeypatch.setattr(proxy_mod, "_PREFERRED_PROXY_POLL", 0.01)

    async def run() -> None:
        hass = SimpleNamespace()
        calls = 0

        def _make_path(source: str, rssi: int) -> object:
            return SimpleNamespace(
                scanner=SimpleNamespace(
                    source=source,
                    name=source,
                    connector=SimpleNamespace(can_connect=lambda: True),
                ),
                advertisement=SimpleNamespace(rssi=rssi),
            )

        # NO_PREFERRED_PROXY returns immediately without querying scanners.
        def _fail_if_called(*_a: object, **_kw: object) -> list[object]:
            raise AssertionError("should not poll when proxy is auto")

        monkeypatch.setattr(
            proxy_mod.bluetooth, "async_scanner_devices_by_address", _fail_if_called
        )
        await proxy_mod.wait_for_preferred_proxy(
            hass, "AA:BB:CC:DD:EE:FF", "AD1204U", "auto", 1.0
        )

        # Case 1: preferred proxy starts unavailable, appears on 3rd poll and wins.
        def _paths_appear(*_a: object, **_kw: object) -> list[object]:
            nonlocal calls
            calls += 1
            if calls < 3:
                return [_make_path("hci0", -70)]
            return [_make_path("hci0", -70), _make_path("esp-living", -50)]

        monkeypatch.setattr(
            proxy_mod.bluetooth, "async_scanner_devices_by_address", _paths_appear
        )
        await proxy_mod.wait_for_preferred_proxy(
            hass, "AA:BB:CC:DD:EE:FF", "AD1204U", "esp-living", 1.0
        )
        assert calls == 3

        # Case 2: preferred proxy never becomes best path -> returns cleanly after timeout.
        monkeypatch.setattr(
            proxy_mod.bluetooth,
            "async_scanner_devices_by_address",
            lambda *_a, **_kw: [_make_path("hci0", -45)],
        )
        await proxy_mod.wait_for_preferred_proxy(
            hass, "AA:BB:CC:DD:EE:FF", "AD1204U", "esp-living", 0.03
        )

    asyncio.run(run())


def test_coordinator_ensure_connected_respects_preferred_proxy(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    coord_mod = _install_ha_stubs(monkeypatch)
    AD1204UCoordinator = coord_mod.AD1204UCoordinator

    async def run() -> None:
        hass = SimpleNamespace(
            loop=asyncio.get_running_loop(),
            async_create_background_task=lambda coro, *, name=None: asyncio.create_task(
                coro, name=name
            ),
        )
        wait_mock = AsyncMock()
        monkeypatch.setattr(coord_mod, "wait_for_preferred_proxy", wait_mock)
        monkeypatch.setattr(
            coord_mod.bluetooth, "async_ble_device_from_address", lambda *_a, **_kw: None
        )

        coord_auto = AD1204UCoordinator(
            hass,
            config_entry=SimpleNamespace(entry_id="e1"),
            address="AA:BB:CC:DD:EE:FF",
            token=b"\x01" * 12,
            name="AD1204U",
            update_interval=30.0,
            idle_release=0.0,
            connection_timeout=5.0,
            bluez_start_notify=False,
            preferred_proxy="auto",
            preferred_proxy_timeout=12.0,
        )
        with pytest.raises(coord_mod.UpdateFailed, match="not currently visible"):
            await coord_auto._ensure_connected()
        wait_mock.assert_not_awaited()

        coord_esp = AD1204UCoordinator(
            hass,
            config_entry=SimpleNamespace(entry_id="e1"),
            address="AA:BB:CC:DD:EE:FF",
            token=b"\x01" * 12,
            name="AD1204U",
            update_interval=30.0,
            idle_release=0.0,
            connection_timeout=5.0,
            bluez_start_notify=False,
            preferred_proxy="esp-living",
            preferred_proxy_timeout=12.0,
        )
        with pytest.raises(coord_mod.UpdateFailed, match="not currently visible"):
            await coord_esp._ensure_connected()
        wait_mock.assert_awaited_once_with(
            hass, "AA:BB:CC:DD:EE:FF", "AD1204U", "esp-living", 12.0
        )

        await coord_auto.async_shutdown()
        await coord_esp.async_shutdown()

    asyncio.run(run())


def _encode_port_notify(piid: int, voltage_v: float, current_a: float, *, status: int = 1, proto: int = 0x08) -> bytes:
    """Build a minimal MIOT property-changed notification payload for one port."""
    val = (
        (status & 0xFF)
        | ((proto & 0xFF) << 8)
        | ((int(round(current_a * 10)) & 0xFF) << 16)
        | ((int(round(voltage_v * 10)) & 0xFF) << 24)
    )
    body = bytes([1, 2]) + piid.to_bytes(2, "little") + bytes([0x04, 0x00]) + val.to_bytes(4, "little")
    total_len = 5 + len(body)
    header = (total_len | 0x2000).to_bytes(2, "little") + (1).to_bytes(2, "little") + b"\x04"
    return header + body


def test_telemetry_throttle_coalesces_and_flushes_trailing(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    coord_mod = _install_ha_stubs(monkeypatch)
    AD1204UCoordinator = coord_mod.AD1204UCoordinator
    PropertyValue = coord_mod.PropertyValue

    async def run() -> None:
        hass = SimpleNamespace(
            loop=asyncio.get_running_loop(),
            async_create_background_task=lambda coro, *, name=None: asyncio.create_task(
                coro, name=name
            ),
        )
        coord = AD1204UCoordinator(
            hass,
            config_entry=SimpleNamespace(entry_id="e1"),
            address="AA:BB:CC:DD:EE:FF",
            token=b"\x01" * 12,
            name="AD1204U",
            update_interval=30.0,
            idle_release=0.0,
            connection_timeout=5.0,
            bluez_start_notify=False,
            min_telemetry_interval=0.08,
        )
        session = object()
        coord._session = session
        coord._baseline_session = session
        # Seed initial port state so subsequent updates are telemetry-only (same status & proto).
        coord._property_values[(2, 1)] = PropertyValue(
            siid=2,
            piid=1,
            status=0,
            type_byte=0x04,
            marker=0,
            value=int.from_bytes(_encode_port_notify(1, 20.0, 1.0)[11:15], "little"),
        )

        published: list[float] = []
        coord.async_set_updated_data = lambda snap: published.append(snap.ports["c1"].power_w)

        # First telemetry change after baseline should publish immediately via call_soon.
        coord._handle_notification(session, _encode_port_notify(1, 20.0, 2.0))
        await asyncio.sleep(0.01)
        assert published == [40.0]

        # Rapid changes inside the 80ms window coalesce and flush only the latest value.
        coord._handle_notification(session, _encode_port_notify(1, 20.0, 2.5))
        coord._handle_notification(session, _encode_port_notify(1, 20.0, 3.0))
        await asyncio.sleep(0.01)
        assert published == [40.0]

        await asyncio.sleep(0.11)
        assert published == [40.0, 60.0]

        await coord.async_shutdown()

    asyncio.run(run())


def test_telemetry_throttle_bypasses_for_discrete_changes(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    coord_mod = _install_ha_stubs(monkeypatch)
    AD1204UCoordinator = coord_mod.AD1204UCoordinator
    PropertyValue = coord_mod.PropertyValue

    async def run() -> None:
        hass = SimpleNamespace(
            loop=asyncio.get_running_loop(),
            async_create_background_task=lambda coro, *, name=None: asyncio.create_task(
                coro, name=name
            ),
        )
        coord = AD1204UCoordinator(
            hass,
            config_entry=SimpleNamespace(entry_id="e1"),
            address="AA:BB:CC:DD:EE:FF",
            token=b"\x01" * 12,
            name="AD1204U",
            update_interval=30.0,
            idle_release=0.0,
            connection_timeout=5.0,
            bluez_start_notify=False,
            min_telemetry_interval=1.0,
        )
        session = object()
        coord._session = session
        coord._baseline_session = session
        coord._property_values[(2, 1)] = PropertyValue(
            siid=2,
            piid=1,
            status=0,
            type_byte=0x04,
            marker=0,
            value=int.from_bytes(_encode_port_notify(1, 20.0, 1.0)[11:15], "little"),
        )
        coord._last_publish_ts = coord_mod.time.monotonic()

        published: list[tuple[bool, float]] = []
        coord.async_set_updated_data = lambda snap: published.append(
            (snap.ports["c1"].in_use, snap.ports["c1"].power_w)
        )

        # Telemetry-only update queues delayed publish.
        coord._handle_notification(session, _encode_port_notify(1, 20.0, 2.0))
        assert coord._notification_publish_handle is not None
        assert published == []

        # Discrete change (unplugged -> status=0, proto=0) cancels timer and publishes immediately.
        coord._handle_notification(
            session, _encode_port_notify(1, 0.0, 0.0, status=0, proto=0)
        )
        assert coord._notification_publish_handle is None
        await asyncio.sleep(0.01)
        assert published == [(False, 0.0)]

        await coord.async_shutdown()

    asyncio.run(run())


def test_telemetry_throttle_zero_publishes_immediately(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    coord_mod = _install_ha_stubs(monkeypatch)
    AD1204UCoordinator = coord_mod.AD1204UCoordinator
    PropertyValue = coord_mod.PropertyValue

    async def run() -> None:
        hass = SimpleNamespace(
            loop=asyncio.get_running_loop(),
            async_create_background_task=lambda coro, *, name=None: asyncio.create_task(
                coro, name=name
            ),
        )
        coord = AD1204UCoordinator(
            hass,
            config_entry=SimpleNamespace(entry_id="e1"),
            address="AA:BB:CC:DD:EE:FF",
            token=b"\x01" * 12,
            name="AD1204U",
            update_interval=30.0,
            idle_release=0.0,
            connection_timeout=5.0,
            bluez_start_notify=False,
            min_telemetry_interval=0.0,
        )
        session = object()
        coord._session = session
        coord._baseline_session = session
        coord._property_values[(2, 1)] = PropertyValue(
            siid=2,
            piid=1,
            status=0,
            type_byte=0x04,
            marker=0,
            value=int.from_bytes(_encode_port_notify(1, 20.0, 1.0)[11:15], "little"),
        )
        coord._last_publish_ts = coord_mod.time.monotonic()

        published: list[float] = []
        coord.async_set_updated_data = lambda snap: published.append(snap.ports["c1"].power_w)

        coord._handle_notification(session, _encode_port_notify(1, 20.0, 2.0))
        assert coord._notification_publish_handle is None
        await asyncio.sleep(0.01)
        assert published == [40.0]

        await coord.async_shutdown()

    asyncio.run(run())


def test_concurrent_set_port_power_preserves_all_bits(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Concurrent turn_on for all 4 ports must not overwrite each other's bits."""
    coord_mod = _install_ha_stubs(monkeypatch)
    AD1204UCoordinator = coord_mod.AD1204UCoordinator
    AD1204UData = coord_mod.AD1204UData
    PropertyValue = coord_mod.PropertyValue

    async def run() -> None:
        hass = SimpleNamespace(
            loop=asyncio.get_running_loop(),
            async_create_background_task=lambda coro, *, name=None: asyncio.create_task(
                coro, name=name
            ),
        )
        coord = AD1204UCoordinator(
            hass,
            config_entry=SimpleNamespace(entry_id="e1"),
            address="AA:BB:CC:DD:EE:FF",
            token=b"\x01" * 12,
            name="AD1204U",
            update_interval=30.0,
            idle_release=0.0,
            connection_timeout=5.0,
            bluez_start_notify=False,
        )
        session = object()
        client = SimpleNamespace(is_connected=True, disconnect=AsyncMock())
        coord._session = session
        coord._baseline_session = session
        coord._client = client
        coord._ensure_connected = AsyncMock(return_value=session)
        coord._schedule_reconcile = lambda *_a, **_kw: None

        # Start with C1=off, C2=on, C3=off, A=on (0b1010 = 0x0A).
        coord._property_values[(2, 0x10)] = PropertyValue(
            siid=2, piid=0x10, status=0, type_byte=0x01, marker=0, value=0x0A
        )
        coord.data = AD1204UData(port_ctl=0x0A)

        writes: list[int] = []

        async def fake_set_property(_session, _siid, _piid, value, **_kw) -> None:
            # Yield control so all 4 concurrent tasks contend on the lock.
            await asyncio.sleep(0.01)
            writes.append(int(value))

        monkeypatch.setattr(coord_mod, "set_property", fake_set_property)

        await asyncio.gather(
            coord.async_set_port_power("c1", True),
            coord.async_set_port_power("c2", True),
            coord.async_set_port_power("c3", True),
            coord.async_set_port_power("a", True),
        )

        # C2 and A were already ON -> skipped; only C1 and C3 wrote, ending at 0x0F.
        assert coord.data.port_ctl == 0x0F
        assert coord._desired_port_ctl == 0x0F
        assert len(writes) == 2
        assert writes[-1] == 0x0F

        await coord.async_shutdown()

    asyncio.run(run())

