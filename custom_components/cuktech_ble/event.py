"""Event entities for per-port charging lifecycle notifications."""

from __future__ import annotations

from homeassistant.components.event import EventEntity, EventEntityDescription
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import AD1204UConfigEntry
from .coordinator import AD1204UCoordinator
from .entity import AD1204UEntity
from .lib.energy import EnergyEvent
from .lib.ports import PORTS

CHARGE_EVENT_TYPES = ["charge_end", "limit_reached", "low_power_shutoff"]


async def async_setup_entry(
    hass: HomeAssistant,
    entry: AD1204UConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    coordinator = entry.runtime_data.coordinator
    async_add_entities(AD1204UChargeEvent(coordinator, port) for port in PORTS)


class AD1204UChargeEvent(AD1204UEntity, EventEntity):
    """Emits `charge_end`, `limit_reached`, and `low_power_shutoff` events."""

    _attr_event_types = CHARGE_EVENT_TYPES

    def __init__(self, coordinator: AD1204UCoordinator, port: str) -> None:
        super().__init__(coordinator, port=port)
        self._port = port
        self._attr_unique_id = f"{coordinator.address}_{port}_charge_event"
        self.entity_description = EventEntityDescription(
            key=f"{port}_charge_event",
            translation_key="charge_event",
        )

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self.async_on_remove(
            self.coordinator.register_event_listener(self._port, self._handle_event)
        )

    def _handle_event(self, event: EnergyEvent) -> None:
        self._trigger_event(event.event_type, event.data)
        self.async_write_ha_state()
