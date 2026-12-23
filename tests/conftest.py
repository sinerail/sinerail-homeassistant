"""Shared fixtures for SineRail EM4-PoE tests."""

from __future__ import annotations

from typing import Any
from unittest.mock import MagicMock

import pytest

from custom_components.sinerail.api import SineRailData, derive_device_meta

SAMPLE_AUTH_OPEN: dict[str, Any] = {
    "auth_enabled": False,
    "authenticated": False,
    "readonly_public": False,
    "lock_sec": 0,
    "portal_active": False,
}

SAMPLE_AUTH_LOCKED: dict[str, Any] = {
    "auth_enabled": True,
    "authenticated": False,
    "readonly_public": False,
    "lock_sec": 0,
    "portal_active": False,
}

SAMPLE_STATUS: dict[str, Any] = {
    "fw": "1.0.0-m7",
    "idf": "v6.1.1",
    "part": "ota_0",
    "heap_kb": 182,
    "psram_kb": 8189,
    "eth_hw": 1,
    "eth_up": 1,
    "eth_spd": 100,
    "eth_ip": "10.2.18.119",
    "wifi_en": 0,
    "wifi_up": 0,
    "wifi_conn": 0,
    "wifi_rssi": -62,
    "wifi_ip": "0.0.0.0",
    "wifi_err": 0,
    "portal_active": 0,
    "portal_ssid": "SineRail-EM4-47C4",
    "portal_psk": 0,
    "hostname": "sinerail-em4-47c4",
    "afe_mock": 0,
    "afe_ok": 1,
    "afe_id": "0x830200",
    "spi_tx": 17169,
    "spi_err": 0,
    "hw_rst": 0,
    "cal_valid": 1,
    "cal_sn": "SR2612-0001",
    "cal_hw": "V5.1",
}

SAMPLE_TELEMETRY: dict[str, Any] = {
    "seq": 101,
    "topo": "3P4W",
    "fnom": 50,
    "grid": 1,
    "freq": 50.02,
    "p_tot": 3456.7,
    "q_tot": 412.3,
    "s_tot": 3481.2,
    "pf_tot": 0.993,
    "e_imp": 192.6178,
    "e_exp": 41.2086,
    "q_imp": 12.345,
    "uab": 398.4,
    "ubc": 397.9,
    "uca": 398.1,
    "wiring": 0,
    "ch": [
        {"lbl": "Phase A", "act": 1, "v": 230.1, "i": 5.012, "p": 1152.1, "s": 1153.3, "pf": 0.999, "ua": 0.0, "ia": 2.5, "ang": 2.5, "wf": 0, "sug": 0},
        {"lbl": "Phase B", "act": 1, "v": 229.8, "i": 5.025, "p": 1151.9, "s": 1154.7, "pf": 0.998, "ua": -120.0, "ia": -117.0, "ang": 3.0, "wf": 0, "sug": 1},
        {"lbl": "Phase C", "act": 1, "v": 230.0, "i": 5.015, "p": 1152.7, "s": 1153.5, "pf": 0.999, "ua": 120.0, "ia": 122.0, "ang": 2.0, "wf": 0, "sug": 2},
        {"lbl": "Neutral", "act": 1, "v": 0.0, "i": 0.042, "p": 0.0, "s": 0.0, "pf": 0.0, "ua": 0.0, "ia": 0.0, "ang": 0.0, "wf": 0, "sug": 3},
    ],
    "net": {"iface": "ETH", "ip": "10.2.18.119"},
    "mqtt": {"conn": 1},
    "mb": {"rtu_on": 1, "rtu_rx": 12, "rtu_tx": 12, "tcp_rx": 8, "tcp_tx": 8, "tcp_cli": 1},
    "afe": {"mock": 0, "ok": 1},
    "alm": 0,
    "alm_cnt": 0,
    "alm_last": "",
}

SAMPLE_ALARMS: dict[str, Any] = {
    "enabled": 1,
    "enable_mask": 127,
    "active_mask": 0b00000100,  # bit 2: voltage_alarm
    "active_count": 1,
    "blank": 0,
    "blank_s": 0,
    "total": 1,
    "last": "Overvoltage on CH0 (256.2V)",
    "bits": [
        {"bit": 0, "key": "grid_outage", "on": 0, "en": 1, "reason": ""},
        {"bit": 1, "key": "phase_loss", "on": 0, "en": 1, "reason": ""},
        {"bit": 2, "key": "voltage_alarm", "on": 1, "en": 1, "reason": "OV CH0 256.2V"},
        {"bit": 3, "key": "unbalance_neutral", "on": 0, "en": 1, "reason": ""},
        {"bit": 4, "key": "overload", "on": 0, "en": 1, "reason": ""},
        {"bit": 5, "key": "wiring_sense_fault", "on": 0, "en": 1, "reason": ""},
        {"bit": 6, "key": "device_afe_fault", "on": 0, "en": 1, "reason": ""},
    ],
    "log": [
        {
            "seq": 7,
            "ts": 1766380000,
            "utc": 1,
            "type": "voltage_alarm",
            "sev": "WARN",
            "ch": 0,
            "val": 256.2,
            "act": 1,
            "msg": "Overvoltage on CH0 (256.2V)",
        }
    ],
}

SAMPLE_ENERGY_STATS: dict[str, Any] = {
    "time_synced": True,
    "solar_enabled": True,
    "currency_code": "USD",
    "currency_symbol": "$",
    "current_tier": 2,
    "current_tou_slot": 1,
    "current_tou_name": "PEAK",
    "current_import_rate": 0.285,
    "current_export_rate": 0.08,
    "solar_power_w": 1820.5,
    "self_consumption_pct": 68.4,
    "tier_progress_pct": 42.5,
    "today": {"imp": 12.345, "exp": 4.567, "sol": 8.912, "cost": 3.52, "fix": 0.0, "rev": 0.37, "net": 3.15},
    "cycle": {"imp": 210.5, "exp": 60.2, "sol": 140.8, "cost": 55.4, "fix": 0.0, "rev": 4.82, "net": 50.58},
    "year": {"imp": 1840.25, "exp": 512.1, "sol": 1200.4, "cost": 480.0, "fix": 0.0, "rev": 41.0, "net": 439.0},
    "lifetime": {
        "imp": 192.6178,
        "exp": 41.2086,
        "ph_imp": [64.1, 64.2, 64.3178],
        "ph_exp": [13.7, 13.7, 13.8086],
    },
    "demand_15m_kw": 3.125,
    "peak_demand_today_kw": 4.85,
    "peak_demand_cycle_kw": 6.42,
    "channels": [
        {"idx": 0, "label": "Phase A", "role": 0, "today_kwh": 4.1, "today_cost": 1.17, "cycle_kwh": 70.1, "cycle_cost": 18.5},
        {"idx": 1, "label": "Phase B", "role": 0, "today_kwh": 4.1, "today_cost": 1.17, "cycle_kwh": 70.2, "cycle_cost": 18.4},
        {"idx": 2, "label": "Phase C", "role": 0, "today_kwh": 4.145, "today_cost": 1.18, "cycle_kwh": 70.2, "cycle_cost": 18.5},
        {"idx": 3, "label": "Neutral", "role": 0, "today_kwh": 0.0, "today_cost": 0.0, "cycle_kwh": 0.0, "cycle_cost": 0.0},
    ],
}

SAMPLE_OTA_EMPTY_URL: dict[str, Any] = {
    "checked": True,
    "update_available": True,
    "state": "idle",
    "progress_pct": 0,
    "current_ver": "1.0.0-m7",
    "latest_ver": "1.0.0",
    "build_time": "2026-12-12",
    "release_notes": "Initial public release",
    "ota_bin_url": "",
    "sha256": "",
    "size": 0,
    "checked_epoch": 1766380000,
    "error": "",
}

SAMPLE_OTA_VALID: dict[str, Any] = {
    "checked": True,
    "update_available": True,
    "state": "idle",
    "progress_pct": 0,
    "current_ver": "1.0.0-m7",
    "latest_ver": "1.0.1",
    "build_time": "2026-12-23",
    "release_notes": "Fix OTA manifest validation and Modbus scaling.",
    "ota_bin_url": "https://sinerail.com/fw/em4-1.0.1.bin",
    "sha256": "0" * 64,
    "size": 1439936,
    "checked_epoch": 1766380100,
    "error": "",
}

SAMPLE_METRICS_TEXT = """# HELP em4_active_power_watts Total active power in watts
# TYPE em4_active_power_watts gauge
em4_active_power_watts 3456.70
# TYPE em4_uptime_seconds counter
em4_uptime_seconds 86421
"""


@pytest.fixture
def sample_data() -> SineRailData:
    """Return a rich SineRailData fixture."""
    return SineRailData(
        status=dict(SAMPLE_STATUS),
        telemetry=dict(SAMPLE_TELEMETRY),
        alarms=dict(SAMPLE_ALARMS),
        energy_stats=dict(SAMPLE_ENERGY_STATS),
        ota=dict(SAMPLE_OTA_EMPTY_URL),
        uptime_s=86421,
    )


@pytest.fixture
def mock_coordinator(sample_data: SineRailData) -> MagicMock:
    """Return a lightweight mock coordinator populated with sample_data."""
    coord = MagicMock()
    coord.data = sample_data
    coord.last_update_success = True
    coord.device_meta = derive_device_meta(SAMPLE_STATUS, "10.2.18.119")
    coord.api = MagicMock()
    coord.api.host = "10.2.18.119"
    coord.api.base_url = "http://10.2.18.119"
    coord.async_add_listener = MagicMock(return_value=lambda: None)
    return coord
