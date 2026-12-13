"""Helpers for discovering connectable Bluetooth adapters/proxies and waiting for a preferred path."""

from __future__ import annotations

import asyncio
import logging
import time
from contextlib import suppress
from typing import Any

from homeassistant.components import bluetooth
from homeassistant.core import HomeAssistant

from .const import NO_PREFERRED_PROXY

_LOGGER = logging.getLogger(__name__)

_PREFERRED_PROXY_POLL = 0.5
_NO_RSSI = -127


def connectable_proxies(hass: HomeAssistant) -> dict[str, str]:
    """Map the source of every connectable Bluetooth adapter or ESPHome proxy to its name."""
    return {
        scanner.source: scanner.name or scanner.source
        for scanner in bluetooth.async_current_scanners(hass)
        if scanner.connectable
    }


def _rssi(device: Any) -> int:
    """Return the advertisement RSSI, falling back to _NO_RSSI when unavailable."""
    adv = getattr(device, "advertisement", None)
    rssi = None if adv is None else getattr(adv, "rssi", None)
    return _NO_RSSI if rssi is None else int(rssi)


def _has_free_slot(device: Any) -> bool:
    """Return whether the scanner currently has a free connection slot."""
    scanner = device.scanner
    connector = getattr(scanner, "connector", None)
    if connector is not None:
        return bool(connector.can_connect())

    try:
        allocations = scanner.get_allocations()
    except AttributeError:
        return True

    return allocations is None or allocations.free > 0


def _best_connection_path(devices: list[Any]) -> Any | None:
    """Return the highest-scored connectable path with a free connection slot."""
    if not devices:
        return None

    by_rssi = sorted(devices, key=_rssi, reverse=True)
    ranked = by_rssi
    if len(by_rssi) > 1:
        rssi_diff = _rssi(by_rssi[0]) - _rssi(by_rssi[1])
        with suppress(AttributeError):
            ranked = sorted(
                by_rssi,
                key=lambda d: d.score_connection_path(rssi_diff),
                reverse=True,
            )

    return next((device for device in ranked if _has_free_slot(device)), None)


async def wait_for_preferred_proxy(
    hass: HomeAssistant,
    address: str,
    name: str,
    source: str,
    timeout: float,
) -> None:
    """Wait until the preferred adapter/proxy is Home Assistant's best path, or timeout."""
    if not source or source == NO_PREFERRED_PROXY or timeout <= 0:
        return

    started = time.monotonic()
    deadline = started + timeout
    while True:
        paths = list(
            bluetooth.async_scanner_devices_by_address(hass, address, connectable=True)
        )
        best = _best_connection_path(paths)
        if best is not None and best.scanner.source == source:
            waited = time.monotonic() - started
            if waited >= _PREFERRED_PROXY_POLL:
                _LOGGER.info(
                    "%s: waited %.1fs for preferred Bluetooth proxy %s to become the best path",
                    name,
                    waited,
                    best.scanner.name or source,
                )
            return

        if time.monotonic() >= deadline:
            fallback = (
                best.scanner.name or best.scanner.source
                if best is not None
                else "whichever proxy answers"
            )
            _LOGGER.warning(
                "%s: preferred Bluetooth proxy %s did not become the best path within %.1fs "
                "- connecting through %s instead",
                name,
                source,
                timeout,
                fallback,
            )
            return

        await asyncio.sleep(_PREFERRED_PROXY_POLL)
