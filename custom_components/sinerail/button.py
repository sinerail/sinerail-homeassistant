"""Button platform for SineRail EM4-PoE remote maintenance actions."""

from __future__ import annotations

from dataclasses import dataclass

from homeassistant.components.button import (
    ButtonDeviceClass,
    ButtonEntity,
    ButtonEntityDescription,
)
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import SineRailConfigEntry
from .api import SineRailError
from .coordinator import SineRailDataUpdateCoordinator
from .entity import SineRailEntity


@dataclass(frozen=True, kw_only=True)
class SineRailButtonEntityDescription(ButtonEntityDescription):
    """Describe a SineRail EM4-PoE maintenance button."""

    slot: str
    action: str
    refresh_after: bool = True


BUTTON_DESCRIPTIONS: tuple[SineRailButtonEntityDescription, ...] = (
    SineRailButtonEntityDescription(
        key="clear_energy_counters",
        slot="btn_clear_energy",
        translation_key="clear_energy_counters",
        entity_category=EntityCategory.CONFIG,
        action="clear_energy",
        refresh_after=True,
    ),
    SineRailButtonEntityDescription(
        key="reset_metering_afe",
        slot="btn_afe_reset",
        translation_key="reset_metering_afe",
        entity_category=EntityCategory.DIAGNOSTIC,
        action="afe_reset",
        refresh_after=True,
    ),
    SineRailButtonEntityDescription(
        key="reboot_meter",
        slot="btn_reboot",
        translation_key="reboot_meter",
        device_class=ButtonDeviceClass.RESTART,
        entity_category=EntityCategory.CONFIG,
        action="reboot",
        refresh_after=False,
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: SineRailConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up SineRail EM4-PoE maintenance buttons."""
    coordinator = entry.runtime_data
    async_add_entities(
        SineRailButtonEntity(coordinator, desc) for desc in BUTTON_DESCRIPTIONS
    )


class SineRailButtonEntity(SineRailEntity, ButtonEntity):
    """Representation of a SineRail EM4-PoE remote maintenance button."""

    entity_description: SineRailButtonEntityDescription

    def __init__(
        self,
        coordinator: SineRailDataUpdateCoordinator,
        description: SineRailButtonEntityDescription,
    ) -> None:
        super().__init__(coordinator, description.slot)
        self.entity_description = description

    async def async_press(self) -> None:
        """Send maintenance action command to the meter."""
        try:
            await self.coordinator.api.async_send_action(self.entity_description.action)
        except SineRailError as err:
            raise HomeAssistantError(
                f"Failed to execute '{self.entity_description.action}' on {self.coordinator.api.host}: {err}"
            ) from err
        if self.entity_description.refresh_after:
            await self.coordinator.async_request_refresh()
