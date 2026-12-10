"""Number entities for hardware port countdown timers, Wh limits, and W cutoffs."""

from __future__ import annotations

from homeassistant.components.number import (
    NumberDeviceClass,
    NumberEntity,
    NumberEntityDescription,
    NumberMode,
)
from homeassistant.const import UnitOfEnergy, UnitOfPower, UnitOfTime
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import AD1204UConfigEntry
from .coordinator import AD1204UCoordinator
from .entity import AD1204UEntity
from .lib.energy import MAX_CHARGE_LIMIT_WH, MAX_LOW_POWER_CUTOFF_W
from .lib.ports import PORTS


async def async_setup_entry(
    hass: HomeAssistant,
    entry: AD1204UConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    coordinator = entry.runtime_data.coordinator
    entities: list[NumberEntity] = []
    for port in PORTS:
        entities.append(AD1204UCountdownNumber(coordinator, port))
        entities.append(AD1204UChargeLimitNumber(coordinator, port))
        entities.append(AD1204ULowPowerCutoffNumber(coordinator, port))
    async_add_entities(entities)


class AD1204UCountdownNumber(AD1204UEntity, NumberEntity):
    """Hardware power-off countdown timer in minutes (0 = disabled)."""

    _attr_device_class = NumberDeviceClass.DURATION
    _attr_native_unit_of_measurement = UnitOfTime.MINUTES
    _attr_native_min_value = 0.0
    _attr_native_max_value = 1439.0
    _attr_native_step = 1.0
    _attr_mode = NumberMode.BOX

    def __init__(self, coordinator: AD1204UCoordinator, port: str) -> None:
        super().__init__(coordinator, port=port)
        self._port = port
        self._attr_unique_id = f"{coordinator.address}_{port}_countdown"
        self.entity_description = NumberEntityDescription(
            key=f"{port}_countdown",
            translation_key="port_countdown",
        )

    @property
    def native_value(self) -> float | None:
        data = self.coordinator.data
        if data is None:
            return None
        val = data.countdowns.get(self._port)
        return None if val is None else float(val)

    async def async_set_native_value(self, value: float) -> None:
        await self.coordinator.async_set_countdown(self._port, int(round(value)))


class AD1204UChargeLimitNumber(AD1204UEntity, NumberEntity):
    """Auto-shutoff energy limit for the current/next session in Wh (0 = disabled)."""

    _attr_device_class = NumberDeviceClass.ENERGY
    _attr_native_unit_of_measurement = UnitOfEnergy.WATT_HOUR
    _attr_native_min_value = 0.0
    _attr_native_max_value = MAX_CHARGE_LIMIT_WH
    _attr_native_step = 1.0
    _attr_mode = NumberMode.BOX

    def __init__(self, coordinator: AD1204UCoordinator, port: str) -> None:
        super().__init__(coordinator, port=port)
        self._port = port
        self._attr_unique_id = f"{coordinator.address}_{port}_charge_limit"
        self.entity_description = NumberEntityDescription(
            key=f"{port}_charge_limit",
            translation_key="charge_limit",
        )

    @property
    def native_value(self) -> float | None:
        data = self.coordinator.data
        if data is None:
            return None
        energy = data.energy.get(self._port)
        return None if energy is None else energy.limit_wh

    async def async_set_native_value(self, value: float) -> None:
        await self.coordinator.async_set_charge_limit(self._port, float(value))


class AD1204ULowPowerCutoffNumber(AD1204UEntity, NumberEntity):
    """Auto-shutoff port when charging power stays at/below threshold (W, 0 = off)."""

    _attr_device_class = NumberDeviceClass.POWER
    _attr_native_unit_of_measurement = UnitOfPower.WATT
    _attr_native_min_value = 0.0
    _attr_native_max_value = MAX_LOW_POWER_CUTOFF_W
    _attr_native_step = 0.5
    _attr_mode = NumberMode.BOX

    def __init__(self, coordinator: AD1204UCoordinator, port: str) -> None:
        super().__init__(coordinator, port=port)
        self._port = port
        self._attr_unique_id = f"{coordinator.address}_{port}_low_power_cutoff"
        self.entity_description = NumberEntityDescription(
            key=f"{port}_low_power_cutoff",
            translation_key="low_power_cutoff",
        )

    @property
    def native_value(self) -> float | None:
        data = self.coordinator.data
        if data is None:
            return None
        energy = data.energy.get(self._port)
        return None if energy is None else energy.low_power_cutoff_w

    async def async_set_native_value(self, value: float) -> None:
        await self.coordinator.async_set_low_power_cutoff(self._port, float(value))
