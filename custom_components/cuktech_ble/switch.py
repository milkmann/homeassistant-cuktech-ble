"""Switch entities for charger settings, port outputs, and protocol toggles."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass

from homeassistant.components.switch import SwitchEntity, SwitchEntityDescription
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import AD1204UConfigEntry
from .coordinator import (
    PROTOCOL_CTRL_BITS,
    AD1204UCoordinator,
    AD1204UData,
    PORT_BIT_INDEX,
)
from .entity import AD1204UEntity


@dataclass(frozen=True, kw_only=True)
class AD1204USwitchDescription(SwitchEntityDescription):
    siid: int
    piid: int
    getter: Callable[[AD1204UData], bool | None]
    kind: str = "bool"


@dataclass(frozen=True, kw_only=True)
class AD1204UPortPowerSwitchDescription(SwitchEntityDescription):
    port: str


@dataclass(frozen=True, kw_only=True)
class AD1204UProtocolSwitchDescription(SwitchEntityDescription):
    port: str
    bit: int


SWITCHES: tuple[AD1204USwitchDescription, ...] = (
    AD1204USwitchDescription(
        key="usb_a_trickle_charging",
        translation_key="usb_a_trickle_charging",
        siid=2,
        piid=0x000F,
        getter=lambda data: data.usb_a_always_on,
    ),
    AD1204USwitchDescription(
        key="screenoff_while_idle",
        translation_key="screenoff_while_idle",
        siid=2,
        piid=0x0013,
        kind="u8",
        getter=lambda data: data.screenoff_while_idle,
    ),
    AD1204USwitchDescription(
        key="screen_dir_lock",
        translation_key="screen_dir_lock",
        siid=2,
        piid=0x0014,
        kind="u8",
        getter=lambda data: data.screen_dir_lock,
    ),
)

PORT_POWER_SWITCHES: tuple[AD1204UPortPowerSwitchDescription, ...] = (
    AD1204UPortPowerSwitchDescription(
        key="port_c1_power",
        translation_key="port_c1_power",
        port="c1",
    ),
    AD1204UPortPowerSwitchDescription(
        key="port_c2_power",
        translation_key="port_c2_power",
        port="c2",
    ),
    AD1204UPortPowerSwitchDescription(
        key="port_c3_power",
        translation_key="port_c3_power",
        port="c3",
    ),
    AD1204UPortPowerSwitchDescription(
        key="port_usb_a_power",
        translation_key="port_usb_a_power",
        port="a",
    ),
)

PROTOCOL_SWITCHES: tuple[AD1204UProtocolSwitchDescription, ...] = (
    AD1204UProtocolSwitchDescription(
        key="c1_pd_protocol",
        translation_key="pd_protocol",
        port="c1",
        bit=0,
        entity_category=EntityCategory.CONFIG,
    ),
    AD1204UProtocolSwitchDescription(
        key="c1_pps_protocol",
        translation_key="pps_protocol",
        port="c1",
        bit=1,
        entity_category=EntityCategory.CONFIG,
    ),
    AD1204UProtocolSwitchDescription(
        key="c1_ufcs_protocol",
        translation_key="ufcs_protocol",
        port="c1",
        bit=2,
        entity_category=EntityCategory.CONFIG,
    ),
    AD1204UProtocolSwitchDescription(
        key="c2_pd_protocol",
        translation_key="pd_protocol",
        port="c2",
        bit=8,
        entity_category=EntityCategory.CONFIG,
    ),
    AD1204UProtocolSwitchDescription(
        key="c2_pps_protocol",
        translation_key="pps_protocol",
        port="c2",
        bit=9,
        entity_category=EntityCategory.CONFIG,
    ),
    AD1204UProtocolSwitchDescription(
        key="c2_ufcs_protocol",
        translation_key="ufcs_protocol",
        port="c2",
        bit=10,
        entity_category=EntityCategory.CONFIG,
    ),
    AD1204UProtocolSwitchDescription(
        key="c3_ufcs_protocol",
        translation_key="ufcs_protocol",
        port="c3",
        bit=16,
        entity_category=EntityCategory.CONFIG,
    ),
    AD1204UProtocolSwitchDescription(
        key="c3_scp_protocol",
        translation_key="scp_protocol",
        port="c3",
        bit=17,
        entity_category=EntityCategory.CONFIG,
    ),
    AD1204UProtocolSwitchDescription(
        key="a_ufcs_protocol",
        translation_key="ufcs_protocol",
        port="a",
        bit=24,
        entity_category=EntityCategory.CONFIG,
    ),
    AD1204UProtocolSwitchDescription(
        key="a_scp_protocol",
        translation_key="scp_protocol",
        port="a",
        bit=25,
        entity_category=EntityCategory.CONFIG,
    ),
)


PROTOCOL_GATES: tuple[str, ...] = ("scp", "mipps", "ufcs")


async def async_setup_entry(
    hass: HomeAssistant,
    entry: AD1204UConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    coordinator = entry.runtime_data.coordinator
    entities: list[SwitchEntity] = [
        *(AD1204USwitch(coordinator, description=desc) for desc in SWITCHES),
        *(
            AD1204UPortPowerSwitch(coordinator, description=desc)
            for desc in PORT_POWER_SWITCHES
        ),
        *(
            AD1204UProtocolSwitch(coordinator, description=desc)
            for desc in PROTOCOL_SWITCHES
        ),
        *(AD1204UProtocolGateSwitch(coordinator, gate=gate) for gate in PROTOCOL_GATES),
    ]
    async_add_entities(entities)


class AD1204USwitch(AD1204UEntity, SwitchEntity):
    entity_description: AD1204USwitchDescription

    def __init__(
        self,
        coordinator: AD1204UCoordinator,
        *,
        description: AD1204USwitchDescription,
    ) -> None:
        super().__init__(coordinator)
        self.entity_description = description
        self._attr_unique_id = f"{coordinator.address}_{description.key}"

    @property
    def is_on(self) -> bool | None:
        data = self.coordinator.data
        if data is None:
            return None
        return self.entity_description.getter(data)

    async def async_turn_on(self, **kwargs: object) -> None:
        await self._write(True)

    async def async_turn_off(self, **kwargs: object) -> None:
        await self._write(False)

    async def _write(self, value: bool) -> None:
        payload: int | bool = (
            int(value) if self.entity_description.kind == "u8" else value
        )
        await self.coordinator.async_set_property(
            self.entity_description.siid,
            self.entity_description.piid,
            payload,
        )


class AD1204UPortPowerSwitch(AD1204UEntity, SwitchEntity):
    """Per-port output power enable switch (piid 0x10 bitmask)."""

    entity_description: AD1204UPortPowerSwitchDescription

    def __init__(
        self,
        coordinator: AD1204UCoordinator,
        *,
        description: AD1204UPortPowerSwitchDescription,
    ) -> None:
        super().__init__(coordinator)
        self.entity_description = description
        self._attr_unique_id = f"{coordinator.address}_{description.key}"

    @property
    def is_on(self) -> bool | None:
        data = self.coordinator.data
        if data is None or data.port_ctl is None:
            return None
        bit = PORT_BIT_INDEX[self.entity_description.port]
        return bool(data.port_ctl & (1 << bit))

    async def async_turn_on(self, **kwargs: object) -> None:
        await self.coordinator.async_set_port_power(self.entity_description.port, True)

    async def async_turn_off(self, **kwargs: object) -> None:
        await self.coordinator.async_set_port_power(self.entity_description.port, False)


class AD1204UProtocolSwitch(AD1204UEntity, SwitchEntity):
    """Per-port fast-charging protocol enable switch (piid 0x15 bitmask)."""

    entity_description: AD1204UProtocolSwitchDescription

    def __init__(
        self,
        coordinator: AD1204UCoordinator,
        *,
        description: AD1204UProtocolSwitchDescription,
    ) -> None:
        super().__init__(coordinator, port=description.port)
        self.entity_description = description
        self._attr_unique_id = f"{coordinator.address}_{description.key}"

    @property
    def is_on(self) -> bool | None:
        data = self.coordinator.data
        if data is None or data.protocol_ctl_extend is None:
            return None
        return bool(data.protocol_ctl_extend & (1 << self.entity_description.bit))

    async def async_turn_on(self, **kwargs: object) -> None:
        await self.coordinator.async_set_protocol_bit(self.entity_description.bit, True)

    async def async_turn_off(self, **kwargs: object) -> None:
        await self.coordinator.async_set_protocol_bit(
            self.entity_description.bit, False
        )


class AD1204UProtocolGateSwitch(AD1204UEntity, SwitchEntity):
    """Global protocol gate backed by PIID 7 (protocol_ctl) bit toggling."""

    _attr_entity_category = EntityCategory.CONFIG
    _attr_entity_registry_enabled_default = False

    def __init__(self, coordinator: AD1204UCoordinator, *, gate: str) -> None:
        super().__init__(coordinator)
        self._gate = gate
        self._bit = PROTOCOL_CTRL_BITS[gate]
        self.entity_description = SwitchEntityDescription(
            key=f"protocol_gate_{gate}",
            translation_key=f"protocol_gate_{gate}",
        )
        self._attr_unique_id = f"{coordinator.address}_protocol_gate_{gate}"

    @property
    def is_on(self) -> bool | None:
        data = self.coordinator.data
        if data is None or data.protocol_ctl is None:
            return None
        return bool(data.protocol_ctl & (1 << self._bit))

    async def async_turn_on(self, **kwargs: object) -> None:
        await self.coordinator.async_set_protocol_gate(self._gate, True)

    async def async_turn_off(self, **kwargs: object) -> None:
        await self.coordinator.async_set_protocol_gate(self._gate, False)
