"""Home Assistant integration for the CUKTECH AD1204U charger."""

from __future__ import annotations

import logging
from dataclasses import dataclass
from pathlib import Path

from homeassistant.components import bluetooth
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_ADDRESS, CONF_TOKEN, Platform
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed, ConfigEntryNotReady
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.storage import Store
from homeassistant.helpers.typing import ConfigType

from .const import (
    CONF_BLUEZ_START_NOTIFY,
    CONF_CONNECTION_TIMEOUT,
    CONF_IDLE_RELEASE,
    CONF_LOCAL_NAME,
    CONF_MIN_TELEMETRY_INTERVAL,
    CONF_PREFERRED_PROXY,
    CONF_PREFERRED_PROXY_TIMEOUT,
    CONF_RESTORE_PORTS_ON_RECONNECT,
    CONF_UPDATE_PERIOD,
    DEFAULT_CONNECTION_TIMEOUT,
    DEFAULT_DEVICE_NAME,
    DEFAULT_IDLE_RELEASE,
    DEFAULT_MIN_TELEMETRY_INTERVAL,
    DEFAULT_PREFERRED_PROXY_TIMEOUT,
    DEFAULT_RESTORE_PORTS_ON_RECONNECT,
    DEFAULT_UPDATE_PERIOD,
    DOMAIN,
    MANUFACTURER,
    MODEL,
    NO_PREFERRED_PROXY,
)
from .coordinator import AD1204UCoordinator
from .entity import PORT_LABELS
from .lib.ports import PORTS
from .lib.xiaomi.auth import MiAuthInvalidTokenError

PLATFORMS: list[Platform] = [
    Platform.BINARY_SENSOR,
    Platform.BUTTON,
    Platform.EVENT,
    Platform.NUMBER,
    Platform.SELECT,
    Platform.SENSOR,
    Platform.SWITCH,
]
_LOGGER = logging.getLogger(__name__)
ENERGY_STORAGE_VERSION = 1
FRONTEND_URL_BASE = "/cuktech_ble"
CARD_FILENAMES: tuple[str, ...] = (
    "cuktech-charger-card.js",
    "cuktech-charger-card-calm.js",
    "cuktech-charger-card-minimal.js",
)
CARD_VERSION = "1.2.6"
_FRONTEND_REGISTERED_KEY = f"{DOMAIN}_frontend_registered"


@dataclass
class AD1204URuntimeData:
    coordinator: AD1204UCoordinator


AD1204UConfigEntry = ConfigEntry[AD1204URuntimeData]  # type: ignore[valid-type]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register bundled Lovelace card assets."""
    await _async_register_frontend(hass)
    return True


async def _async_register_frontend(hass: HomeAssistant) -> None:
    """Serve and register bundled Lovelace cards once per HA startup."""
    if hass.data.get(_FRONTEND_REGISTERED_KEY):
        return
    frontend_dir = Path(__file__).parent / "frontend"
    available = [
        (filename, frontend_dir / filename)
        for filename in CARD_FILENAMES
        if (frontend_dir / filename).is_file()
    ]
    if not available or getattr(hass, "http", None) is None:
        return
    try:
        from homeassistant.components.frontend import add_extra_js_url
        from homeassistant.components.http import StaticPathConfig
    except ImportError:
        return

    static_paths = [
        StaticPathConfig(f"{FRONTEND_URL_BASE}/{filename}", str(path), cache_headers=False)
        for filename, path in available
    ]
    await hass.http.async_register_static_paths(static_paths)
    for filename, _ in available:
        add_extra_js_url(hass, f"{FRONTEND_URL_BASE}/{filename}?v={CARD_VERSION}")
    hass.data[_FRONTEND_REGISTERED_KEY] = True


async def async_setup_entry(hass: HomeAssistant, entry: AD1204UConfigEntry) -> bool:
    address = entry.data[CONF_ADDRESS]
    if not bluetooth.async_address_present(hass, address, connectable=True):
        raise ConfigEntryNotReady(f"{address} not currently visible over Bluetooth")

    try:
        token = bytes.fromhex(entry.data[CONF_TOKEN])
    except (KeyError, ValueError) as exc:
        raise ConfigEntryAuthFailed("The saved BLE token is not valid hex") from exc
    if len(token) != 12:
        raise ConfigEntryAuthFailed(
            "The saved BLE token must contain exactly 12 bytes"
        )

    options = entry.options
    store_key = f"{DOMAIN}.{address.lower().replace(':', '_')}.energy"
    energy_store: Store[dict] = Store(hass, ENERGY_STORAGE_VERSION, store_key)
    coordinator = AD1204UCoordinator(
        hass,
        config_entry=entry,
        address=address,
        token=token,
        name=entry.data.get(CONF_LOCAL_NAME) or entry.title,
        update_interval=float(options.get(CONF_UPDATE_PERIOD, DEFAULT_UPDATE_PERIOD)),
        idle_release=float(options.get(CONF_IDLE_RELEASE, DEFAULT_IDLE_RELEASE)),
        connection_timeout=float(
            options.get(CONF_CONNECTION_TIMEOUT, DEFAULT_CONNECTION_TIMEOUT)
        ),
        bluez_start_notify=bool(options.get(CONF_BLUEZ_START_NOTIFY, False)),
        energy_store=energy_store,
        restore_ports_on_reconnect=bool(
            options.get(
                CONF_RESTORE_PORTS_ON_RECONNECT,
                DEFAULT_RESTORE_PORTS_ON_RECONNECT,
            )
        ),
        preferred_proxy=str(
            options.get(CONF_PREFERRED_PROXY, NO_PREFERRED_PROXY) or NO_PREFERRED_PROXY
        ),
        preferred_proxy_timeout=float(
            options.get(
                CONF_PREFERRED_PROXY_TIMEOUT,
                DEFAULT_PREFERRED_PROXY_TIMEOUT,
            )
        ),
        min_telemetry_interval=float(
            options.get(
                CONF_MIN_TELEMETRY_INTERVAL,
                DEFAULT_MIN_TELEMETRY_INTERVAL,
            )
        ),
    )
    await coordinator.async_load_energy_state()
    try:
        await coordinator.async_config_entry_first_refresh()
    except ConfigEntryNotReady as exc:
        if _is_invalid_token_failure(exc):
            raise ConfigEntryAuthFailed(
                "The charger rejected the configured BLE token"
            ) from exc
        raise

    entry.runtime_data = AD1204URuntimeData(coordinator=coordinator)
    _ensure_device_hierarchy(
        hass, entry, address, firmware_version=coordinator.firmware_version
    )
    entry.async_on_unload(entry.add_update_listener(_async_update_listener))
    entry.async_on_unload(coordinator.async_start_bluetooth_listener())
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await _async_register_frontend(hass)
    return True


def _is_invalid_token_failure(error: BaseException) -> bool:
    """Return whether an exception chain contains a confirmed token rejection."""
    seen: set[int] = set()
    current: BaseException | None = error
    while current is not None and id(current) not in seen:
        if isinstance(current, MiAuthInvalidTokenError):
            return True
        seen.add(id(current))
        current = current.__cause__ or current.__context__
    return False


def _ensure_device_hierarchy(
    hass: HomeAssistant,
    entry: AD1204UConfigEntry,
    address: str,
    *,
    firmware_version: str | None,
) -> None:
    """Register the parent device up-front and relink orphaned sub-devices.

    If sub-devices were created before the parent existed, their via_device_id
    stays None and the UI won't nest them. We repair that on every setup, and
    also propagate the parent's area to any sub-devices that don't have one.
    """
    registry = dr.async_get(hass)
    parent_info = {
        "config_entry_id": entry.entry_id,
        "identifiers": {(DOMAIN, address)},
        "connections": {(dr.CONNECTION_BLUETOOTH, address)},
        "name": DEFAULT_DEVICE_NAME,
        "manufacturer": MANUFACTURER,
        "model": MODEL,
    }
    # Home Assistant's device registry stores firmware/software version here.
    if firmware_version is not None:
        parent_info["sw_version"] = firmware_version

    parent = registry.async_get_or_create(**parent_info)
    if firmware_version is not None and parent.sw_version != firmware_version:
        registry.async_update_device(parent.id, sw_version=firmware_version)
    for port in PORTS:
        label = PORT_LABELS.get(port, port.upper())
        child = registry.async_get_or_create(
            config_entry_id=entry.entry_id,
            identifiers={(DOMAIN, f"{address}_{port}")},
            name=f"{DEFAULT_DEVICE_NAME} {label}",
            manufacturer=MANUFACTURER,
            model=f"{MODEL} {label}",
            via_device_id=parent.id,
        )
        updates: dict = {}
        if child.via_device_id != parent.id:
            updates["via_device_id"] = parent.id
        if child.area_id is None and parent.area_id is not None:
            updates["area_id"] = parent.area_id
        if child.sw_version is not None:
            updates["sw_version"] = None
        if updates:
            registry.async_update_device(child.id, **updates)


async def async_unload_entry(hass: HomeAssistant, entry: AD1204UConfigEntry) -> bool:
    ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if ok:
        await entry.runtime_data.coordinator.async_shutdown()
    return ok


async def _async_update_listener(hass: HomeAssistant, entry: AD1204UConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)
