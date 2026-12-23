"""Tests for binary_sensor, button, event, and diagnostics platforms."""

from __future__ import annotations

from unittest.mock import AsyncMock, MagicMock

import pytest

from homeassistant.components.binary_sensor import BinarySensorDeviceClass
from homeassistant.const import CONF_HOST, CONF_PASSWORD, CONF_PORT
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError

from custom_components.sinerail.binary_sensor import (
    BINARY_SENSOR_DESCRIPTIONS,
    SineRailBinarySensorEntity,
)
from custom_components.sinerail.button import BUTTON_DESCRIPTIONS, SineRailButtonEntity
from custom_components.sinerail.diagnostics import async_get_config_entry_diagnostics
from custom_components.sinerail.event import SineRailAlarmEventEntity
from custom_components.sinerail.update import SineRailFirmwareUpdateEntity

from .conftest import SAMPLE_OTA_VALID


def test_binary_sensors_map_all_7_alarms_and_health(mock_coordinator) -> None:
    by_slot = {
        d.slot: SineRailBinarySensorEntity(mock_coordinator, d)
        for d in BINARY_SENSOR_DESCRIPTIONS
    }
    assert by_slot["alm_voltage"].is_on is True
    assert by_slot["alm_voltage"].entity_description.device_class is BinarySensorDeviceClass.PROBLEM
    assert by_slot["alm_voltage"].extra_state_attributes["reason"] == "OV CH0 256.2V"
    assert by_slot["alm_outage"].is_on is False
    assert by_slot["eth_link"].is_on is True
    assert by_slot["afe_online"].is_on is True
    assert by_slot["alm_voltage"].unique_id == "sn_sr2612_0001_alm_voltage"


async def test_button_press_invokes_api(mock_coordinator) -> None:
    mock_coordinator.api.async_send_action = AsyncMock(return_value={"ok": True})
    mock_coordinator.async_request_refresh = AsyncMock()

    by_slot = {d.slot: SineRailButtonEntity(mock_coordinator, d) for d in BUTTON_DESCRIPTIONS}
    await by_slot["btn_clear_energy"].async_press()
    mock_coordinator.api.async_send_action.assert_awaited_with("clear_energy")
    mock_coordinator.async_request_refresh.assert_awaited_once()

    mock_coordinator.async_request_refresh.reset_mock()
    await by_slot["btn_reboot"].async_press()
    mock_coordinator.api.async_send_action.assert_awaited_with("reboot")
    mock_coordinator.async_request_refresh.assert_not_awaited()


def test_event_entity_triggers_only_on_newer_seq(mock_coordinator) -> None:
    ent = SineRailAlarmEventEntity(mock_coordinator)
    ent._trigger_event = MagicMock()
    ent.async_write_ha_state = MagicMock()

    # Same seq should not re-fire
    ent._handle_coordinator_update()
    ent._trigger_event.assert_not_called()

    # Newer seq fires event with attributes
    mock_coordinator.data.alarms["log"] = [
        {
            "seq": 8,
            "type": "overload",
            "sev": "CRIT",
            "ch": 1,
            "val": 105.4,
            "act": 1,
            "msg": "Overload on CH1",
        }
    ]
    ent._handle_coordinator_update()
    ent._trigger_event.assert_called_once()
    ev_type, attrs = ent._trigger_event.call_args.args
    assert ev_type == "overload"
    assert attrs["seq"] == 8
    assert attrs["message"] == "Overload on CH1"


async def test_diagnostics_redacts_sensitive_fields(mock_coordinator) -> None:
    entry = MagicMock()
    entry.entry_id = "abc123"
    entry.title = "SineRail EM4-PoE"
    entry.data = {CONF_HOST: "10.2.18.119", CONF_PORT: 80, CONF_PASSWORD: "supersecret"}
    entry.options = {"scan_interval": 5}
    entry.runtime_data = mock_coordinator

    diag = await async_get_config_entry_diagnostics(MagicMock(spec=HomeAssistant), entry)
    assert diag["entry"]["data"][CONF_PASSWORD] == "**REDACTED**"
    assert diag["entry"]["data"][CONF_HOST] == "**REDACTED**"
    assert diag["coordinator_data"]["status"]["eth_ip"] == "**REDACTED**"
    assert diag["coordinator_data"]["status"]["cal_sn"] == "**REDACTED**"
    assert diag["device_meta"]["serial_number"] == "**REDACTED**"
    assert diag["coordinator_data"]["telemetry"]["freq"] == 50.02


async def test_update_entity_ignores_empty_ota_url_and_installs_valid_ota(
    mock_coordinator,
) -> None:
    mock_coordinator.api.async_install_ota = AsyncMock(return_value={"ok": True})
    mock_coordinator.async_request_refresh = AsyncMock()

    ent = SineRailFirmwareUpdateEntity(mock_coordinator)

    # 1. Empty ota_bin_url (live placeholder bug) must NOT advertise an update
    assert ent.installed_version == "1.0.0-m7"
    assert ent.latest_version == "1.0.0-m7"
    assert ent.release_summary is None
    assert await ent.async_release_notes() is None
    assert ent.in_progress is False
    assert ent.update_percentage is None
    with pytest.raises(HomeAssistantError):
        await ent.async_install(None, False)
    mock_coordinator.api.async_install_ota.assert_not_awaited()

    # 2. Valid downloadable HTTPS binary advertises update, tracks progress, and installs
    mock_coordinator.data.ota = {**SAMPLE_OTA_VALID, "state": "downloading", "progress_pct": 45}
    assert ent.latest_version == "1.0.1"
    assert ent.release_summary is not None
    assert "Fix OTA manifest validation" in (await ent.async_release_notes() or "")
    assert ent.in_progress is True
    assert ent.update_percentage == 45

    mock_coordinator.data.ota = {**SAMPLE_OTA_VALID, "state": "verifying", "progress_pct": 99}
    assert ent.in_progress is True
    assert ent.update_percentage == 99

    mock_coordinator.data.ota = dict(SAMPLE_OTA_VALID)
    await ent.async_install(None, False)
    mock_coordinator.api.async_install_ota.assert_awaited_once()
    mock_coordinator.async_request_refresh.assert_awaited_once()
