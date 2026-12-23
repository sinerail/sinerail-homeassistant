"""Constants for the SineRail EM4-PoE integration."""

from __future__ import annotations

from typing import Final

DOMAIN: Final = "sinerail"
VERSION: Final = "1.0.4"

MANUFACTURER: Final = "SineRail"
MODEL: Final = "EM4-PoE"
DEFAULT_HW_VERSION: Final = "V5.1"

DEFAULT_PORT: Final = 80
DEFAULT_SCAN_INTERVAL: Final = 5
MIN_SCAN_INTERVAL: Final = 2
MAX_SCAN_INTERVAL: Final = 60

CONF_SCAN_INTERVAL: Final = "scan_interval"

STATIC_URL_PATH: Final = f"/{DOMAIN}/www"
CARD_JS_FILENAME: Final = "sinerail-em4-cockpit-card.js"
CARD_JS_URL: Final = f"{STATIC_URL_PATH}/{CARD_JS_FILENAME}?v={VERSION}"

# Mapping of firmware alarm bit indices (svc_alarm.h) to HA / Cockpit card slots
ALARM_BITS: Final[tuple[tuple[int, str, str], ...]] = (
    (0, "grid_outage", "alm_outage"),
    (1, "phase_loss", "alm_phase_loss"),
    (2, "voltage_alarm", "alm_voltage"),
    (3, "unbalance_neutral", "alm_unbal"),
    (4, "overload", "alm_overload"),
    (5, "wiring_sense_fault", "alm_wiring"),
    (6, "device_afe_fault", "alm_afe"),
)

# Canonical event types reported by the firmware /api/v1/alarms log entries
ALARM_EVENT_TYPES: Final[list[str]] = [
    "grid_outage",
    "grid_restore",
    "phase_loss",
    "phase_restore",
    "voltage_alarm",
    "overvoltage",
    "undervoltage",
    "unbalance_neutral",
    "overload",
    "wiring_sense_fault",
    "device_afe_fault",
    "alarm_cleared",
    "unknown",
]

# Firmware wiring_flags bitmask labels (matches svc_metering_diag.c / WebUI)
_WIRING_FLAG_LABELS: Final[tuple[tuple[int, str], ...]] = (
    (1 << 0, "NO_VOLT"),
    (1 << 1, "NO_LOAD"),
    (1 << 2, "REV_CT"),
    (1 << 3, "PHASE_SWAP"),
    (1 << 4, "MISSING_VOLT"),
    (1 << 5, "NEUTRAL_HIGH"),
    (1 << 6, "UNBALANCE"),
)


def decode_wiring_flags(flags: int | None) -> str:
    """Decode firmware wiring doctor bitmask into a compact status string."""
    if not flags:
        return "OK"
    parts = [name for bit, name in _WIRING_FLAG_LABELS if flags & bit]
    return ", ".join(parts) if parts else f"FAULT(0x{flags:X})"


# Known firmware currencies mapped to ISO 4217 codes when currency_code is absent
CURRENCY_SYMBOL_FALLBACK: Final[dict[str, str]] = {
    "$": "USD",
    "€": "EUR",
    "£": "GBP",
    "¥": "CNY",
    "A$": "AUD",
    "NT$": "TWD",
    "₩": "KRW",
}
