"""DataUpdateCoordinator for SineRail EM4-PoE."""

from __future__ import annotations

from datetime import timedelta
import logging

import aiohttp

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .api import (
    SineRailApiClient,
    SineRailAuthError,
    SineRailConnectionError,
    SineRailData,
    SineRailDeviceMeta,
    derive_device_meta,
)
from .const import DEFAULT_SCAN_INTERVAL, DOMAIN

_LOGGER = logging.getLogger(__name__)


class SineRailDataUpdateCoordinator(DataUpdateCoordinator[SineRailData]):
    """Coordinate local polling of a single SineRail EM4-PoE energy meter."""

    def __init__(
        self,
        hass: HomeAssistant,
        api: SineRailApiClient,
        device_meta: SineRailDeviceMeta,
        scan_interval: int = DEFAULT_SCAN_INTERVAL,
    ) -> None:
        super().__init__(
            hass,
            _LOGGER,
            name=f"{DOMAIN}_{device_meta.anchor}",
            update_interval=timedelta(seconds=scan_interval),
        )
        self.api = api
        self.device_meta = device_meta

    async def _async_update_data(self) -> SineRailData:
        try:
            data = await self.api.async_fetch_all()
        except SineRailAuthError as err:
            raise ConfigEntryAuthFailed(
                f"Authentication failed for SineRail device at {self.api.host}"
            ) from err
        except (SineRailConnectionError, aiohttp.ClientError, TimeoutError) as err:
            raise UpdateFailed(
                f"Error communicating with SineRail device at {self.api.host}: {err}"
            ) from err

        if data.status:
            # Refresh firmware/hardware metadata without changing unique anchor
            latest = derive_device_meta(data.status, self.api.host)
            self.device_meta = SineRailDeviceMeta(
                anchor=self.device_meta.anchor,
                hostname=latest.hostname,
                mac=latest.mac or self.device_meta.mac,
                fw_version=latest.fw_version,
                hw_version=latest.hw_version,
                serial_number=latest.serial_number or self.device_meta.serial_number,
                model=latest.model,
            )
        return data
