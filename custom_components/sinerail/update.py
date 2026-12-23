"""Update platform for SineRail EM4-PoE firmware updates."""

from __future__ import annotations

from typing import Any

from homeassistant.components.update import (
    UpdateDeviceClass,
    UpdateEntity,
    UpdateEntityFeature,
)
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import SineRailConfigEntry
from .api import SineRailError
from .coordinator import SineRailDataUpdateCoordinator
from .entity import SineRailEntity


def _has_installable_update(ota: dict[str, Any]) -> bool:
    """Return True only when a valid downloadable firmware binary is advertised."""
    if not ota.get("update_available"):
        return False
    latest = str(ota.get("latest_ver") or "").strip()
    url = str(ota.get("ota_bin_url") or "").strip()
    return bool(latest) and url.startswith(("http://", "https://"))


async def async_setup_entry(
    hass: HomeAssistant,
    entry: SineRailConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up SineRail firmware update entity from a config entry."""
    coordinator = entry.runtime_data
    async_add_entities([SineRailFirmwareUpdateEntity(coordinator)])


class SineRailFirmwareUpdateEntity(SineRailEntity, UpdateEntity):
    """Represent the device online OTA firmware update state."""

    _attr_device_class = UpdateDeviceClass.FIRMWARE
    _attr_entity_category = EntityCategory.CONFIG
    _attr_translation_key = "firmware_update"
    _attr_supported_features = (
        UpdateEntityFeature.INSTALL
        | UpdateEntityFeature.PROGRESS
        | UpdateEntityFeature.RELEASE_NOTES
    )
    _attr_release_url = "https://sinerail.com/releases"

    def __init__(self, coordinator: SineRailDataUpdateCoordinator) -> None:
        super().__init__(coordinator, "fw_update")

    @property
    def _ota(self) -> dict[str, Any]:
        if not self.coordinator.data:
            return {}
        return self.coordinator.data.ota or {}

    @property
    def title(self) -> str:
        """Return firmware title for the connected device model."""
        return f"SineRail {self.coordinator.device_meta.model} Firmware"

    @property
    def installed_version(self) -> str:
        """Return the currently installed firmware version."""
        ver = str(self._ota.get("current_ver") or "").strip()
        return ver or self.coordinator.device_meta.fw_version

    @property
    def latest_version(self) -> str:
        """Return latest downloadable version, or installed_version if none."""
        ota = self._ota
        if _has_installable_update(ota):
            return str(ota["latest_ver"]).strip()
        return self.installed_version

    @property
    def in_progress(self) -> bool:
        """Return True while the meter is downloading, verifying, or rebooting."""
        return str(self._ota.get("state") or "") in (
            "downloading",
            "verifying",
            "rebooting",
        )

    @property
    def update_percentage(self) -> int | None:
        """Return OTA download/verify progress percentage while in progress."""
        if not self.in_progress:
            return None
        try:
            pct = int(self._ota.get("progress_pct") or 0)
        except (TypeError, ValueError):
            return 0
        return max(0, min(100, pct))

    @property
    def release_summary(self) -> str | None:
        """Return short release summary only when an installable update exists."""
        ota = self._ota
        if not _has_installable_update(ota):
            return None
        notes = str(ota.get("release_notes") or "").strip()
        return notes[:255] if notes else None

    async def async_release_notes(self) -> str | None:
        """Return full release notes when an installable update exists."""
        ota = self._ota
        if not _has_installable_update(ota):
            return None
        notes = str(ota.get("release_notes") or "").strip()
        return notes or None

    async def async_install(
        self, version: str | None, backup: bool, **kwargs: Any
    ) -> None:
        """Start online OTA installation on the device."""
        if not _has_installable_update(self._ota):
            raise HomeAssistantError(
                "No downloadable firmware binary URL is available for this update."
            )
        try:
            await self.coordinator.api.async_install_ota()
        except SineRailError as err:
            raise HomeAssistantError(
                f"Failed to start firmware update: {err}"
            ) from err
        await self.coordinator.async_request_refresh()
