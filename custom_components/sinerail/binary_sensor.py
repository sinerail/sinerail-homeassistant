"""Binary sensor platform for SineRail EM4-PoE alarms and hardware health."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

from homeassistant.components.binary_sensor import (
    BinarySensorDeviceClass,
    BinarySensorEntity,
    BinarySensorEntityDescription,
)
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import SineRailConfigEntry
from .api import SineRailData
from .const import ALARM_BITS
from .coordinator import SineRailDataUpdateCoordinator
from .entity import SineRailEntity


def _alarm_bit_entry(data: SineRailData, bit: int) -> dict[str, Any] | None:
    bits = data.alarms.get("bits")
    if isinstance(bits, list):
        for item in bits:
            if isinstance(item, dict) and item.get("bit") == bit:
                return item
    return None


def _alarm_is_on(data: SineRailData, bit: int) -> bool:
    entry = _alarm_bit_entry(data, bit)
    if entry is not None and "on" in entry:
        return bool(entry["on"])
    mask = int(data.alarms.get("active_mask", data.telemetry.get("alm", 0)) or 0)
    return bool(mask & (1 << bit))


@dataclass(frozen=True, kw_only=True)
class SineRailBinarySensorEntityDescription(BinarySensorEntityDescription):
    """Describe a SineRail EM4-PoE binary sensor."""

    slot: str
    value_fn: Callable[[SineRailData], bool | None]
    extra_attrs_fn: Callable[[SineRailData], dict[str, Any]] | None = None


def _build_alarm_descriptions() -> list[SineRailBinarySensorEntityDescription]:
    items: list[SineRailBinarySensorEntityDescription] = []
    for bit, key, slot in ALARM_BITS:
        items.append(
            SineRailBinarySensorEntityDescription(
                key=key,
                slot=slot,
                translation_key=key,
                device_class=BinarySensorDeviceClass.PROBLEM,
                value_fn=lambda d, b=bit: _alarm_is_on(d, b),
                extra_attrs_fn=lambda d, b=bit: {
                    "bit": b,
                    "enabled": bool((_alarm_bit_entry(d, b) or {}).get("en", 1)),
                    "reason": str((_alarm_bit_entry(d, b) or {}).get("reason") or ""),
                },
            )
        )
    return items


BINARY_SENSOR_DESCRIPTIONS: tuple[SineRailBinarySensorEntityDescription, ...] = (
    *_build_alarm_descriptions(),
    SineRailBinarySensorEntityDescription(
        key="eth_link",
        slot="eth_link",
        translation_key="eth_link",
        device_class=BinarySensorDeviceClass.CONNECTIVITY,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: bool(d.status.get("eth_up")),
        extra_attrs_fn=lambda d: {
            "speed_mbps": d.status.get("eth_spd"),
            "hw_detected": bool(d.status.get("eth_hw")),
        },
    ),
    SineRailBinarySensorEntityDescription(
        key="afe_online",
        slot="afe_online",
        translation_key="afe_online",
        device_class=BinarySensorDeviceClass.CONNECTIVITY,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: bool(d.status.get("afe_ok")),
        extra_attrs_fn=lambda d: {
            "chip_id": d.status.get("afe_id"),
            "mock_mode": bool(d.status.get("afe_mock")),
        },
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: SineRailConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up SineRail EM4-PoE binary sensors from a config entry."""
    coordinator = entry.runtime_data
    async_add_entities(
        SineRailBinarySensorEntity(coordinator, desc)
        for desc in BINARY_SENSOR_DESCRIPTIONS
    )


class SineRailBinarySensorEntity(SineRailEntity, BinarySensorEntity):
    """Representation of a SineRail EM4-PoE alarm or health binary sensor."""

    entity_description: SineRailBinarySensorEntityDescription

    def __init__(
        self,
        coordinator: SineRailDataUpdateCoordinator,
        description: SineRailBinarySensorEntityDescription,
    ) -> None:
        super().__init__(coordinator, description.slot)
        self.entity_description = description

    @property
    def is_on(self) -> bool | None:
        """Return True if the problem is active or connectivity is up."""
        if not self.coordinator.data:
            return None
        return self.entity_description.value_fn(self.coordinator.data)

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        """Return optional extra state attributes."""
        if self.entity_description.extra_attrs_fn and self.coordinator.data:
            return self.entity_description.extra_attrs_fn(self.coordinator.data)
        return None
