"""Tests for sensor platform values, classes, and Energy Dashboard compliance."""

from __future__ import annotations

from homeassistant.components.sensor import SensorDeviceClass, SensorStateClass
from homeassistant.const import EntityCategory, UnitOfEnergy, UnitOfPower

from custom_components.sinerail.sensor import SENSOR_DESCRIPTIONS, SineRailSensorEntity


def test_sensor_values_and_energy_dashboard_compliance(mock_coordinator) -> None:
    by_slot = {d.slot: SineRailSensorEntity(mock_coordinator, d) for d in SENSOR_DESCRIPTIONS}

    # Totals
    assert by_slot["p_tot"].native_value == 3456.7
    assert by_slot["p_tot"].entity_description.device_class is SensorDeviceClass.POWER
    assert by_slot["p_tot"].entity_description.native_unit_of_measurement is UnitOfPower.WATT
    assert by_slot["freq"].native_value == 50.02
    assert by_slot["pf_tot"].native_value == 0.993

    # Energy Dashboard compatibility
    for slot in (
        "e_imp",
        "e_exp",
        "e_imp0",
        "e_imp1",
        "e_imp2",
        "e_exp0",
        "e_exp1",
        "e_exp2",
        "e_day_imp",
        "e_cyc_imp",
        "e_yr_imp",
        "e_yr_exp",
        "e_yr_sol",
        "e_cyc_ch3",
    ):
        ent = by_slot[slot]
        assert ent.entity_description.device_class is SensorDeviceClass.ENERGY, slot
        assert ent.entity_description.state_class is SensorStateClass.TOTAL_INCREASING, slot
        assert ent.entity_description.native_unit_of_measurement is UnitOfEnergy.KILO_WATT_HOUR, slot

    assert by_slot["e_imp"].native_value == 192.6178
    assert by_slot["e_exp"].native_value == 41.2086
    assert by_slot["e_imp0"].native_value == 64.1
    assert by_slot["e_exp0"].native_value == 13.7
    assert by_slot["e_exp1"].native_value == 13.7
    assert by_slot["e_exp2"].native_value == 13.8086
    assert by_slot["e_yr_exp"].native_value == 512.1
    assert by_slot["e_yr_sol"].native_value == 1200.4

    # Dynamic currency units and MONETARY device_class on cost/rate sensors
    assert by_slot["c_day"].native_value == 3.52
    assert by_slot["c_day"].native_unit_of_measurement == "USD"
    for slot in ("ch0_cy_cost", "ch1_cy_cost", "ch2_cy_cost", "ch3_cy_cost"):
        assert by_slot[slot].entity_description.device_class is SensorDeviceClass.MONETARY, slot
    assert by_slot["rate_imp"].native_value == 0.285
    assert by_slot["rate_imp"].native_unit_of_measurement == "USD/kWh"
    assert by_slot["rate_exp"].native_value == 0.08
    assert by_slot["rate_exp"].native_unit_of_measurement == "USD/kWh"

    # Neutral mode hides CH3 apparent power and aux cycle energy
    assert by_slot["i3"].native_value == 0.042
    assert by_slot["s3"].native_value is None
    assert by_slot["e_cyc_ch3"].native_value is None

    # 1P4C / Split-Phase mode exposes CH3 aux cycle energy
    mock_coordinator.data.telemetry = {**mock_coordinator.data.telemetry, "topo": "1P4C"}
    mock_coordinator.data.energy_stats["channels"][3]["cycle_kwh"] = 18.75
    assert by_slot["e_cyc_ch3"].native_value == 18.75

    # Diagnostics have EntityCategory.DIAGNOSTIC
    for slot in ("wiring", "cal", "spi_err", "hw_rst", "uptime_s", "wifi_rssi", "ip_addr"):
        assert by_slot[slot].entity_description.entity_category is EntityCategory.DIAGNOSTIC
    assert by_slot["wiring"].native_value == "OK"
    assert by_slot["cal"].native_value == "CALIBRATED"
    assert by_slot["uptime_s"].native_value == 86421

    # unique_id suffix matches Cockpit card SUFFIX_RULES contract
    assert by_slot["p_tot"].unique_id == "sn_sr2612_0001_p_tot"
    assert by_slot["demand_15m"].native_value == 3.125
