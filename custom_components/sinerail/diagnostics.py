"""Diagnostics support for SineRail EM4-PoE."""

from __future__ import annotations

from dataclasses import asdict
from typing import Any

from homeassistant.components.diagnostics import async_redact_data
from homeassistant.const import CONF_HOST, CONF_PASSWORD
from homeassistant.core import HomeAssistant

from . import SineRailConfigEntry

TO_REDACT: set[str] = {
    CONF_HOST,
    CONF_PASSWORD,
    "eth_ip",
    "wifi_ip",
    "ip",
    "mac",
    "cal_sn",
    "serial_number",
    "portal_ssid",
    "wifi_ssid",
}


async def async_get_config_entry_diagnostics(
    hass: HomeAssistant, entry: SineRailConfigEntry
) -> dict[str, Any]:
    """Return redacted diagnostics for a SineRail EM4-PoE config entry."""
    coordinator = entry.runtime_data
    data = coordinator.data
    payload: dict[str, Any] = {
        "entry": {
            "entry_id": entry.entry_id,
            "title": entry.title,
            "data": dict(entry.data),
            "options": dict(entry.options),
        },
        "device_meta": asdict(coordinator.device_meta),
        "last_update_success": coordinator.last_update_success,
        "coordinator_data": (
            {
                "status": data.status,
                "telemetry": data.telemetry,
                "alarms": data.alarms,
                "energy_stats": data.energy_stats,
                "ota": data.ota,
                "uptime_s": data.uptime_s,
            }
            if data
            else None
        ),
    }
    return async_redact_data(payload, TO_REDACT)
