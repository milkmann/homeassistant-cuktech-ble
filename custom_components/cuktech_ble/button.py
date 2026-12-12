"""Button entities for the AD1204U integration."""

from __future__ import annotations

from homeassistant.components.button import ButtonEntity, ButtonEntityDescription
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import AD1204UConfigEntry
from .coordinator import AD1204UCoordinator
from .entity import AD1204UEntity

RESET_DESCRIPTION = ButtonEntityDescription(
    key="reset_settings",
    translation_key="reset_settings",
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: AD1204UConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    coordinator = entry.runtime_data.coordinator
    async_add_entities([AD1204UResetSettingsButton(coordinator)])


class AD1204UResetSettingsButton(AD1204UEntity, ButtonEntity):
    """Trigger the device settings-reset MIOT action (siid=2, aiid=1)."""

    _attr_entity_category = EntityCategory.CONFIG
    entity_description = RESET_DESCRIPTION

    def __init__(self, coordinator: AD1204UCoordinator) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{coordinator.address}_reset_settings"

    async def async_press(self) -> None:
        await self.coordinator.async_factory_reset()
