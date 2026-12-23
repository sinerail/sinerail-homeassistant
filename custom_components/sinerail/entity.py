"""Shared base entity for SineRail EM4-PoE platforms."""

from __future__ import annotations

from homeassistant.helpers.device_registry import CONNECTION_NETWORK_MAC, DeviceInfo, format_mac
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN, MANUFACTURER
from .coordinator import SineRailDataUpdateCoordinator


class SineRailEntity(CoordinatorEntity[SineRailDataUpdateCoordinator]):
    """Base entity bound to a SineRail EM4-PoE device."""

    _attr_has_entity_name = True

    def __init__(
        self,
        coordinator: SineRailDataUpdateCoordinator,
        slot: str,
    ) -> None:
        super().__init__(coordinator)
        self._slot = slot
        self._attr_unique_id = f"{coordinator.device_meta.anchor}_{slot}"

    @property
    def device_info(self) -> DeviceInfo:
        """Return device registry metadata using modern DeviceInfo construction."""
        meta = self.coordinator.device_meta
        connections = (
            {(CONNECTION_NETWORK_MAC, format_mac(meta.mac))} if meta.mac else set()
        )
        return DeviceInfo(
            identifiers={(DOMAIN, meta.anchor)},
            connections=connections,
            manufacturer=MANUFACTURER,
            model=meta.model,
            name=f"SineRail {meta.model} ({meta.hostname})",
            sw_version=meta.fw_version,
            hw_version=meta.hw_version,
            serial_number=meta.serial_number,
            configuration_url=self.coordinator.api.base_url,
        )
