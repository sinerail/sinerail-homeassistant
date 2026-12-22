"""Tests for SineRailDataUpdateCoordinator."""

from __future__ import annotations

from unittest.mock import AsyncMock, MagicMock

import pytest

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import UpdateFailed

from custom_components.sinerail.api import (
    SineRailAuthError,
    SineRailConnectionError,
    SineRailData,
    derive_device_meta,
)
from custom_components.sinerail.coordinator import SineRailDataUpdateCoordinator

from .conftest import SAMPLE_STATUS


async def test_coordinator_success_and_recovery(sample_data: SineRailData) -> None:
    hass = MagicMock(spec=HomeAssistant)
    api = MagicMock()
    api.host = "10.2.18.119"
    api.async_fetch_all = AsyncMock(return_value=sample_data)

    meta = derive_device_meta(SAMPLE_STATUS, "10.2.18.119")
    coord = SineRailDataUpdateCoordinator(hass, api, meta, scan_interval=5)

    # Normal poll
    result = await coord._async_update_data()
    assert result.telemetry["p_tot"] == 3456.7
    assert coord.device_meta.fw_version == "1.0.0-m7"

    # Network outage raises UpdateFailed (entities become unavailable)
    api.async_fetch_all = AsyncMock(side_effect=SineRailConnectionError("offline"))
    with pytest.raises(UpdateFailed):
        await coord._async_update_data()

    # Recovery succeeds cleanly
    api.async_fetch_all = AsyncMock(return_value=sample_data)
    recovered = await coord._async_update_data()
    assert recovered.telemetry["freq"] == 50.02


async def test_coordinator_auth_error_triggers_reauth() -> None:
    hass = MagicMock(spec=HomeAssistant)
    api = MagicMock()
    api.host = "10.2.18.119"
    api.async_fetch_all = AsyncMock(side_effect=SineRailAuthError("expired"))

    meta = derive_device_meta(SAMPLE_STATUS, "10.2.18.119")
    coord = SineRailDataUpdateCoordinator(hass, api, meta)

    with pytest.raises(ConfigEntryAuthFailed):
        await coord._async_update_data()
