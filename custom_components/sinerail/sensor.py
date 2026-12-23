"""Sensor platform for SineRail EM4-PoE smart energy meters."""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorEntityDescription,
    SensorStateClass,
)
from homeassistant.const import (
    DEGREE,
    PERCENTAGE,
    SIGNAL_STRENGTH_DECIBELS_MILLIWATT,
    EntityCategory,
    UnitOfApparentPower,
    UnitOfElectricCurrent,
    UnitOfElectricPotential,
    UnitOfEnergy,
    UnitOfFrequency,
    UnitOfInformation,
    UnitOfPower,
    UnitOfReactivePower,
    UnitOfTime,
)
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.typing import StateType

from . import SineRailConfigEntry
from .api import SineRailData
from .const import CURRENCY_SYMBOL_FALLBACK, decode_wiring_flags
from .coordinator import SineRailDataUpdateCoordinator
from .entity import SineRailEntity


def _ch(data: SineRailData, idx: int, key: str) -> Any:
    channels = data.telemetry.get("ch")
    if isinstance(channels, list) and len(channels) > idx:
        item = channels[idx]
        if isinstance(item, dict):
            return item.get(key)
    return None


def _nested(src: dict[str, Any], *keys: str) -> Any:
    cur: Any = src
    for k in keys:
        if isinstance(cur, dict):
            cur = cur.get(k)
        else:
            return None
    return cur


def _arr_item(src: dict[str, Any], path: tuple[str, ...], idx: int) -> Any:
    arr = _nested(src, *path)
    if isinstance(arr, list) and len(arr) > idx:
        return arr[idx]
    return None


def _currency_unit(data: SineRailData) -> str | None:
    code = str(data.energy_stats.get("currency_code") or "").strip().upper()
    if len(code) == 3 and code.isalpha():
        return code
    sym = str(data.energy_stats.get("currency_symbol") or "").strip()
    if sym in CURRENCY_SYMBOL_FALLBACK:
        return CURRENCY_SYMBOL_FALLBACK[sym]
    return sym or None


def _rate_unit(data: SineRailData) -> str | None:
    cur = _currency_unit(data)
    return f"{cur}/kWh" if cur else None


def _ch_cycle_cost(data: SineRailData, idx: int) -> float | None:
    channels = data.energy_stats.get("channels")
    if isinstance(channels, list) and len(channels) > idx:
        val = channels[idx].get("cycle_cost")
        return float(val) if val is not None else None
    return None


def _ch_cycle_kwh(data: SineRailData, idx: int) -> float | None:
    channels = data.energy_stats.get("channels")
    if isinstance(channels, list) and len(channels) > idx:
        val = channels[idx].get("cycle_kwh")
        return float(val) if val is not None else None
    return None


def _is_neutral_topo(data: SineRailData) -> bool:
    return str(data.telemetry.get("topo") or "3P4W") in ("3P4W", "3P3W")


def _to_float(val: Any) -> float | None:
    if val is None or isinstance(val, bool):
        return None
    try:
        return float(val)
    except (TypeError, ValueError):
        return None


def _to_int(val: Any) -> int | None:
    if val is None or isinstance(val, bool):
        return None
    try:
        return int(val)
    except (TypeError, ValueError):
        return None


@dataclass(frozen=True, kw_only=True)
class SineRailSensorEntityDescription(SensorEntityDescription):
    """Describe a SineRail EM4-PoE sensor entity."""

    slot: str
    value_fn: Callable[[SineRailData], StateType]
    unit_fn: Callable[[SineRailData], str | None] | None = None
    extra_attrs_fn: Callable[[SineRailData], dict[str, Any]] | None = None


def _phase_descriptions() -> list[SineRailSensorEntityDescription]:
    items: list[SineRailSensorEntityDescription] = []
    phase_names = ("a", "b", "c")
    for idx, ph in enumerate(phase_names):
        items.extend(
            [
                SineRailSensorEntityDescription(
                    key=f"phase_{ph}_voltage",
                    slot=f"u{idx}",
                    translation_key=f"phase_{ph}_voltage",
                    device_class=SensorDeviceClass.VOLTAGE,
                    state_class=SensorStateClass.MEASUREMENT,
                    native_unit_of_measurement=UnitOfElectricPotential.VOLT,
                    suggested_display_precision=2,
                    value_fn=lambda d, i=idx: _to_float(_ch(d, i, "v")),
                ),
                SineRailSensorEntityDescription(
                    key=f"phase_{ph}_current",
                    slot=f"i{idx}",
                    translation_key=f"phase_{ph}_current",
                    device_class=SensorDeviceClass.CURRENT,
                    state_class=SensorStateClass.MEASUREMENT,
                    native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
                    suggested_display_precision=3,
                    value_fn=lambda d, i=idx: _to_float(_ch(d, i, "i")),
                ),
                SineRailSensorEntityDescription(
                    key=f"phase_{ph}_power",
                    slot=f"p{idx}",
                    translation_key=f"phase_{ph}_power",
                    device_class=SensorDeviceClass.POWER,
                    state_class=SensorStateClass.MEASUREMENT,
                    native_unit_of_measurement=UnitOfPower.WATT,
                    suggested_display_precision=1,
                    value_fn=lambda d, i=idx: _to_float(_ch(d, i, "p")),
                ),
                SineRailSensorEntityDescription(
                    key=f"phase_{ph}_power_factor",
                    slot=f"pf{idx}",
                    translation_key=f"phase_{ph}_power_factor",
                    device_class=SensorDeviceClass.POWER_FACTOR,
                    state_class=SensorStateClass.MEASUREMENT,
                    suggested_display_precision=3,
                    value_fn=lambda d, i=idx: _to_float(_ch(d, i, "pf")),
                ),
                SineRailSensorEntityDescription(
                    key=f"phase_{ph}_angle",
                    slot=f"ang{idx}",
                    translation_key=f"phase_{ph}_angle",
                    state_class=SensorStateClass.MEASUREMENT,
                    native_unit_of_measurement=DEGREE,
                    suggested_display_precision=1,
                    entity_registry_enabled_default=False,
                    value_fn=lambda d, i=idx: _to_float(_ch(d, i, "ang")),
                ),
                SineRailSensorEntityDescription(
                    key=f"phase_{ph}_energy_import",
                    slot=f"e_imp{idx}",
                    translation_key=f"phase_{ph}_energy_import",
                    device_class=SensorDeviceClass.ENERGY,
                    state_class=SensorStateClass.TOTAL_INCREASING,
                    native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
                    suggested_display_precision=3,
                    value_fn=lambda d, i=idx: _to_float(
                        _arr_item(d.energy_stats, ("lifetime", "ph_imp"), i)
                    ),
                ),
                SineRailSensorEntityDescription(
                    key=f"phase_{ph}_energy_export",
                    slot=f"e_exp{idx}",
                    translation_key=f"phase_{ph}_energy_export",
                    device_class=SensorDeviceClass.ENERGY,
                    state_class=SensorStateClass.TOTAL_INCREASING,
                    native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
                    suggested_display_precision=3,
                    value_fn=lambda d, i=idx: _to_float(
                        _arr_item(d.energy_stats, ("lifetime", "ph_exp"), i)
                    ),
                ),
                SineRailSensorEntityDescription(
                    key=f"phase_{ph}_cycle_cost",
                    slot=f"ch{idx}_cy_cost",
                    translation_key=f"phase_{ph}_cycle_cost",
                    device_class=SensorDeviceClass.MONETARY,
                    state_class=SensorStateClass.TOTAL,
                    suggested_display_precision=2,
                    value_fn=lambda d, i=idx: _ch_cycle_cost(d, i),
                    unit_fn=_currency_unit,
                ),
            ]
        )
    return items


SENSOR_DESCRIPTIONS: tuple[SineRailSensorEntityDescription, ...] = (
    # --- Total electrical measurements ---
    SineRailSensorEntityDescription(
        key="total_active_power",
        slot="p_tot",
        translation_key="total_active_power",
        device_class=SensorDeviceClass.POWER,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfPower.WATT,
        suggested_display_precision=1,
        value_fn=lambda d: _to_float(d.telemetry.get("p_tot")),
    ),
    SineRailSensorEntityDescription(
        key="total_reactive_power",
        slot="q_tot",
        translation_key="total_reactive_power",
        device_class=SensorDeviceClass.REACTIVE_POWER,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfReactivePower.VOLT_AMPERE_REACTIVE,
        suggested_display_precision=1,
        value_fn=lambda d: _to_float(d.telemetry.get("q_tot")),
    ),
    SineRailSensorEntityDescription(
        key="total_apparent_power",
        slot="s_tot",
        translation_key="total_apparent_power",
        device_class=SensorDeviceClass.APPARENT_POWER,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfApparentPower.VOLT_AMPERE,
        suggested_display_precision=1,
        value_fn=lambda d: _to_float(d.telemetry.get("s_tot")),
    ),
    SineRailSensorEntityDescription(
        key="total_power_factor",
        slot="pf_tot",
        translation_key="total_power_factor",
        device_class=SensorDeviceClass.POWER_FACTOR,
        state_class=SensorStateClass.MEASUREMENT,
        suggested_display_precision=3,
        value_fn=lambda d: _to_float(d.telemetry.get("pf_tot")),
    ),
    SineRailSensorEntityDescription(
        key="grid_frequency",
        slot="freq",
        translation_key="grid_frequency",
        device_class=SensorDeviceClass.FREQUENCY,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfFrequency.HERTZ,
        suggested_display_precision=2,
        value_fn=lambda d: _to_float(d.telemetry.get("freq")),
    ),
    # --- Line-to-line voltages ---
    SineRailSensorEntityDescription(
        key="line_voltage_ab",
        slot="uab",
        translation_key="line_voltage_ab",
        device_class=SensorDeviceClass.VOLTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfElectricPotential.VOLT,
        suggested_display_precision=1,
        value_fn=lambda d: _to_float(d.telemetry.get("uab")),
    ),
    SineRailSensorEntityDescription(
        key="line_voltage_bc",
        slot="ubc",
        translation_key="line_voltage_bc",
        device_class=SensorDeviceClass.VOLTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfElectricPotential.VOLT,
        suggested_display_precision=1,
        value_fn=lambda d: _to_float(d.telemetry.get("ubc")),
    ),
    SineRailSensorEntityDescription(
        key="line_voltage_ca",
        slot="uca",
        translation_key="line_voltage_ca",
        device_class=SensorDeviceClass.VOLTAGE,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfElectricPotential.VOLT,
        suggested_display_precision=1,
        value_fn=lambda d: _to_float(d.telemetry.get("uca")),
    ),
    # --- Lifetime cumulative energy (Home Assistant Energy Dashboard native) ---
    SineRailSensorEntityDescription(
        key="total_energy_import",
        slot="e_imp",
        translation_key="total_energy_import",
        device_class=SensorDeviceClass.ENERGY,
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
        suggested_display_precision=4,
        value_fn=lambda d: _to_float(d.telemetry.get("e_imp")),
    ),
    SineRailSensorEntityDescription(
        key="total_energy_export",
        slot="e_exp",
        translation_key="total_energy_export",
        device_class=SensorDeviceClass.ENERGY,
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
        suggested_display_precision=4,
        value_fn=lambda d: _to_float(d.telemetry.get("e_exp")),
    ),
    # --- Per-phase (CH0..CH2) ---
    *_phase_descriptions(),
    # --- Channel 3 (Neutral in 3P, Aux circuit in 1P/Split) ---
    SineRailSensorEntityDescription(
        key="neutral_current",
        slot="i3",
        translation_key="neutral_current",
        device_class=SensorDeviceClass.CURRENT,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfElectricCurrent.AMPERE,
        suggested_display_precision=3,
        value_fn=lambda d: _to_float(_ch(d, 3, "i")),
    ),
    SineRailSensorEntityDescription(
        key="neutral_apparent_power",
        slot="s3",
        translation_key="neutral_apparent_power",
        device_class=SensorDeviceClass.APPARENT_POWER,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfApparentPower.VOLT_AMPERE,
        suggested_display_precision=1,
        value_fn=lambda d: None if _is_neutral_topo(d) else _to_float(_ch(d, 3, "s")),
    ),
    SineRailSensorEntityDescription(
        key="neutral_cycle_cost",
        slot="ch3_cy_cost",
        translation_key="neutral_cycle_cost",
        device_class=SensorDeviceClass.MONETARY,
        state_class=SensorStateClass.TOTAL,
        suggested_display_precision=2,
        value_fn=lambda d: _ch_cycle_cost(d, 3),
        unit_fn=_currency_unit,
    ),
    SineRailSensorEntityDescription(
        key="aux_cycle_energy",
        slot="e_cyc_ch3",
        translation_key="aux_cycle_energy",
        device_class=SensorDeviceClass.ENERGY,
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
        suggested_display_precision=3,
        value_fn=lambda d: None if _is_neutral_topo(d) else _ch_cycle_kwh(d, 3),
    ),
    # --- Energy stats & billing ---
    SineRailSensorEntityDescription(
        key="today_energy_import",
        slot="e_day_imp",
        translation_key="today_energy_import",
        device_class=SensorDeviceClass.ENERGY,
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
        suggested_display_precision=3,
        value_fn=lambda d: _to_float(_nested(d.energy_stats, "today", "imp")),
    ),
    SineRailSensorEntityDescription(
        key="today_energy_export",
        slot="e_day_exp",
        translation_key="today_energy_export",
        device_class=SensorDeviceClass.ENERGY,
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
        suggested_display_precision=3,
        value_fn=lambda d: _to_float(_nested(d.energy_stats, "today", "exp")),
    ),
    SineRailSensorEntityDescription(
        key="today_solar_generation",
        slot="e_day_sol",
        translation_key="today_solar_generation",
        device_class=SensorDeviceClass.ENERGY,
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
        suggested_display_precision=3,
        value_fn=lambda d: _to_float(_nested(d.energy_stats, "today", "sol")),
    ),
    SineRailSensorEntityDescription(
        key="billing_cycle_import",
        slot="e_cyc_imp",
        translation_key="billing_cycle_import",
        device_class=SensorDeviceClass.ENERGY,
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
        suggested_display_precision=3,
        value_fn=lambda d: _to_float(_nested(d.energy_stats, "cycle", "imp")),
    ),
    SineRailSensorEntityDescription(
        key="billing_cycle_export",
        slot="e_cyc_exp",
        translation_key="billing_cycle_export",
        device_class=SensorDeviceClass.ENERGY,
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
        suggested_display_precision=3,
        value_fn=lambda d: _to_float(_nested(d.energy_stats, "cycle", "exp")),
    ),
    SineRailSensorEntityDescription(
        key="billing_cycle_solar_generation",
        slot="e_cyc_sol",
        translation_key="billing_cycle_solar_generation",
        device_class=SensorDeviceClass.ENERGY,
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
        suggested_display_precision=3,
        value_fn=lambda d: _to_float(_nested(d.energy_stats, "cycle", "sol")),
    ),
    SineRailSensorEntityDescription(
        key="year_energy_import",
        slot="e_yr_imp",
        translation_key="year_energy_import",
        device_class=SensorDeviceClass.ENERGY,
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
        suggested_display_precision=3,
        value_fn=lambda d: _to_float(_nested(d.energy_stats, "year", "imp")),
    ),
    SineRailSensorEntityDescription(
        key="year_energy_export",
        slot="e_yr_exp",
        translation_key="year_energy_export",
        device_class=SensorDeviceClass.ENERGY,
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
        suggested_display_precision=3,
        value_fn=lambda d: _to_float(_nested(d.energy_stats, "year", "exp")),
    ),
    SineRailSensorEntityDescription(
        key="year_solar_generation",
        slot="e_yr_sol",
        translation_key="year_solar_generation",
        device_class=SensorDeviceClass.ENERGY,
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement=UnitOfEnergy.KILO_WATT_HOUR,
        suggested_display_precision=3,
        value_fn=lambda d: _to_float(_nested(d.energy_stats, "year", "sol")),
    ),
    SineRailSensorEntityDescription(
        key="solar_generation_power",
        slot="p_sol",
        translation_key="solar_generation_power",
        device_class=SensorDeviceClass.POWER,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfPower.WATT,
        suggested_display_precision=1,
        value_fn=lambda d: _to_float(d.energy_stats.get("solar_power_w")),
    ),
    SineRailSensorEntityDescription(
        key="solar_self_consumption",
        slot="self_pct",
        translation_key="solar_self_consumption",
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=PERCENTAGE,
        suggested_display_precision=1,
        value_fn=lambda d: _to_float(d.energy_stats.get("self_consumption_pct")),
    ),
    SineRailSensorEntityDescription(
        key="today_electricity_cost",
        slot="c_day",
        translation_key="today_electricity_cost",
        device_class=SensorDeviceClass.MONETARY,
        state_class=SensorStateClass.TOTAL,
        suggested_display_precision=2,
        value_fn=lambda d: _to_float(_nested(d.energy_stats, "today", "cost")),
        unit_fn=_currency_unit,
    ),
    SineRailSensorEntityDescription(
        key="today_export_credit",
        slot="c_day_rev",
        translation_key="today_export_credit",
        device_class=SensorDeviceClass.MONETARY,
        state_class=SensorStateClass.TOTAL,
        suggested_display_precision=2,
        value_fn=lambda d: _to_float(_nested(d.energy_stats, "today", "rev")),
        unit_fn=_currency_unit,
    ),
    SineRailSensorEntityDescription(
        key="today_net_bill",
        slot="c_day_net",
        translation_key="today_net_bill",
        device_class=SensorDeviceClass.MONETARY,
        state_class=SensorStateClass.TOTAL,
        suggested_display_precision=2,
        value_fn=lambda d: _to_float(_nested(d.energy_stats, "today", "net")),
        unit_fn=_currency_unit,
    ),
    SineRailSensorEntityDescription(
        key="billing_cycle_cost",
        slot="c_cyc",
        translation_key="billing_cycle_cost",
        device_class=SensorDeviceClass.MONETARY,
        state_class=SensorStateClass.TOTAL,
        suggested_display_precision=2,
        value_fn=lambda d: _to_float(_nested(d.energy_stats, "cycle", "cost")),
        unit_fn=_currency_unit,
    ),
    SineRailSensorEntityDescription(
        key="billing_cycle_export_credit",
        slot="c_cyc_rev",
        translation_key="billing_cycle_export_credit",
        device_class=SensorDeviceClass.MONETARY,
        state_class=SensorStateClass.TOTAL,
        suggested_display_precision=2,
        value_fn=lambda d: _to_float(_nested(d.energy_stats, "cycle", "rev")),
        unit_fn=_currency_unit,
    ),
    SineRailSensorEntityDescription(
        key="billing_cycle_net_bill",
        slot="c_cyc_net",
        translation_key="billing_cycle_net_bill",
        device_class=SensorDeviceClass.MONETARY,
        state_class=SensorStateClass.TOTAL,
        suggested_display_precision=2,
        value_fn=lambda d: _to_float(_nested(d.energy_stats, "cycle", "net")),
        unit_fn=_currency_unit,
    ),
    SineRailSensorEntityDescription(
        key="current_tariff_rate",
        slot="rate_imp",
        translation_key="current_tariff_rate",
        state_class=SensorStateClass.MEASUREMENT,
        suggested_display_precision=4,
        value_fn=lambda d: _to_float(d.energy_stats.get("current_import_rate")),
        unit_fn=_rate_unit,
    ),
    SineRailSensorEntityDescription(
        key="current_export_rate",
        slot="rate_exp",
        translation_key="current_export_rate",
        state_class=SensorStateClass.MEASUREMENT,
        suggested_display_precision=4,
        value_fn=lambda d: _to_float(d.energy_stats.get("current_export_rate")),
        unit_fn=_rate_unit,
    ),
    SineRailSensorEntityDescription(
        key="current_tariff_tier",
        slot="tier_now",
        translation_key="current_tariff_tier",
        value_fn=lambda d: (
            f"Tier {int(d.energy_stats['current_tier'])}"
            if d.energy_stats.get("current_tier") is not None
            else None
        ),
    ),
    SineRailSensorEntityDescription(
        key="current_tou_period",
        slot="tou_now",
        translation_key="current_tou_period",
        value_fn=lambda d: (
            str(d.energy_stats["current_tou_name"])
            if d.energy_stats.get("current_tou_name")
            else None
        ),
    ),
    SineRailSensorEntityDescription(
        key="tariff_tier_progress",
        slot="tier_pct",
        translation_key="tariff_tier_progress",
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=PERCENTAGE,
        suggested_display_precision=1,
        value_fn=lambda d: _to_float(d.energy_stats.get("tier_progress_pct")),
    ),
    # --- 15-min Demand ---
    SineRailSensorEntityDescription(
        key="15_min_demand",
        slot="demand_15m",
        translation_key="15_min_demand",
        device_class=SensorDeviceClass.POWER,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfPower.KILO_WATT,
        suggested_display_precision=3,
        value_fn=lambda d: _to_float(d.energy_stats.get("demand_15m_kw")),
    ),
    SineRailSensorEntityDescription(
        key="today_peak_demand",
        slot="peak_demand_today",
        translation_key="today_peak_demand",
        device_class=SensorDeviceClass.POWER,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfPower.KILO_WATT,
        suggested_display_precision=3,
        value_fn=lambda d: _to_float(d.energy_stats.get("peak_demand_today_kw")),
    ),
    SineRailSensorEntityDescription(
        key="cycle_peak_demand",
        slot="peak_demand_cycle",
        translation_key="cycle_peak_demand",
        device_class=SensorDeviceClass.POWER,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfPower.KILO_WATT,
        suggested_display_precision=3,
        value_fn=lambda d: _to_float(d.energy_stats.get("peak_demand_cycle_kw")),
    ),
    # --- Diagnostics ---
    SineRailSensorEntityDescription(
        key="wiring_doctor",
        slot="wiring",
        translation_key="wiring_doctor",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: decode_wiring_flags(_to_int(d.telemetry.get("wiring"))),
        extra_attrs_fn=lambda d: {
            "raw_flags": _to_int(d.telemetry.get("wiring")) or 0,
            "topology": d.telemetry.get("topo"),
        },
    ),
    SineRailSensorEntityDescription(
        key="factory_calibration",
        slot="cal",
        translation_key="factory_calibration",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: "CALIBRATED" if d.status.get("cal_valid") else "UNCALIBRATED",
    ),
    SineRailSensorEntityDescription(
        key="spi_errors",
        slot="spi_err",
        translation_key="spi_errors",
        state_class=SensorStateClass.TOTAL_INCREASING,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: _to_int(d.status.get("spi_err")),
    ),
    SineRailSensorEntityDescription(
        key="afe_hardware_resets",
        slot="hw_rst",
        translation_key="afe_hardware_resets",
        state_class=SensorStateClass.TOTAL_INCREASING,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: _to_int(d.status.get("hw_rst")),
    ),
    SineRailSensorEntityDescription(
        key="uptime",
        slot="uptime_s",
        translation_key="uptime",
        device_class=SensorDeviceClass.DURATION,
        state_class=SensorStateClass.TOTAL_INCREASING,
        native_unit_of_measurement=UnitOfTime.SECONDS,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: d.uptime_s,
    ),
    SineRailSensorEntityDescription(
        key="wi_fi_signal",
        slot="wifi_rssi",
        translation_key="wi_fi_signal",
        device_class=SensorDeviceClass.SIGNAL_STRENGTH,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=SIGNAL_STRENGTH_DECIBELS_MILLIWATT,
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: (
            _to_int(d.status.get("wifi_rssi")) if d.status.get("wifi_up") else None
        ),
    ),
    SineRailSensorEntityDescription(
        key="ip_address",
        slot="ip_addr",
        translation_key="ip_address",
        entity_category=EntityCategory.DIAGNOSTIC,
        value_fn=lambda d: (
            _nested(d.telemetry, "net", "ip")
            or d.status.get("eth_ip")
            or d.status.get("wifi_ip")
        ),
    ),
    SineRailSensorEntityDescription(
        key="free_heap",
        slot="heap_kb",
        translation_key="free_heap",
        device_class=SensorDeviceClass.DATA_SIZE,
        state_class=SensorStateClass.MEASUREMENT,
        native_unit_of_measurement=UnitOfInformation.KILOBYTES,
        entity_category=EntityCategory.DIAGNOSTIC,
        entity_registry_enabled_default=False,
        value_fn=lambda d: _to_int(d.status.get("heap_kb")),
    ),
)


async def async_setup_entry(
    hass: HomeAssistant,
    entry: SineRailConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up SineRail EM4-PoE sensors from a config entry."""
    coordinator = entry.runtime_data
    async_add_entities(
        SineRailSensorEntity(coordinator, desc) for desc in SENSOR_DESCRIPTIONS
    )


class SineRailSensorEntity(SineRailEntity, SensorEntity):
    """Representation of a SineRail EM4-PoE sensor."""

    entity_description: SineRailSensorEntityDescription

    def __init__(
        self,
        coordinator: SineRailDataUpdateCoordinator,
        description: SineRailSensorEntityDescription,
    ) -> None:
        super().__init__(coordinator, description.slot)
        self.entity_description = description

    @property
    def native_value(self) -> StateType:
        """Return the latest sensor value."""
        if not self.coordinator.data:
            return None
        return self.entity_description.value_fn(self.coordinator.data)

    @property
    def native_unit_of_measurement(self) -> str | None:
        """Return dynamic currency/rate unit when configured, else static unit."""
        if self.entity_description.unit_fn and self.coordinator.data:
            return self.entity_description.unit_fn(self.coordinator.data)
        return self.entity_description.native_unit_of_measurement

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        """Return optional extra state attributes."""
        if self.entity_description.extra_attrs_fn and self.coordinator.data:
            return self.entity_description.extra_attrs_fn(self.coordinator.data)
        return None
