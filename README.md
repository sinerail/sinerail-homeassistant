# SineRail for Home Assistant

[![Add Integration](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=sinerail)
[![Open in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=sinerail&repository=sinerail-homeassistant&category=integration)

Official local-polling Home Assistant integration for **SineRail EM4-PoE** 3-phase / 4-channel smart energy meters, compatible with **Home Assistant 2026.11+ Marketplace** and **HACS**.

It communicates directly with your meter over local HTTP (zero cloud required), supports optional local WebUI admin authentication, exposes all electrical, billing, demand, alarm, and diagnostic entities, and automatically bundles the **SineRail EM4-PoE Cockpit** Lovelace card.

## Features

- **100% Local Polling** — Connects directly over Ethernet/PoE or Wi-Fi via the device HTTP API (`/api/v1/*`) using Home Assistant's managed `aiohttp` session.
- **Zeroconf Auto-Discovery** — Automatically discovers meters broadcasting `_http._tcp.local.` with `vendor=sinerail` and `model=em4-poe`.
- **Local Auth Support** — Detects WebUI admin password protection automatically during setup and supports seamless session re-login, Reauth, and Reconfigure flows.
- **Energy Dashboard Ready** — Cumulative total and per-phase import/export energy sensors use `SensorDeviceClass.ENERGY`, `SensorStateClass.TOTAL_INCREASING`, and `kWh`.
- **Tariff, Billing & 15-Min Demand** — Exposes today/cycle/year energy, electricity cost, export credit, net bill, active tier/TOU rate, solar generation, and 15-minute sliding demand/peak sensors.
- **7-Point Electrical Alarm Center** — Maps all 7 on-board Core 1 debounced alarms (`grid_outage`, `phase_loss`, `voltage_alarm`, `unbalance_neutral`, `overload`, `wiring_sense_fault`, `device_afe_fault`) to `binary_sensor` (`PROBLEM`) entities plus an `event` entity for alarm log history.
- **Bundled Cockpit Card** — Automatically registers `/sinerail/www/sinerail-em4-cockpit-card.js` with zero external CDN dependencies and automatically binds to entities from either this integration or MQTT Discovery.
- **Remote Maintenance** — Adds `Clear Energy Counters`, `Reset Metering AFE`, and `Reboot Meter` buttons.
- **Redacted Diagnostics** — One-click diagnostic download with automatic redaction of IP addresses, passwords, MACs, SSIDs, and serial numbers.
- **Native Brand Assets** — Ships light/dark `icon` and `logo` transparent PNG assets in `custom_components/sinerail/brand/`.

## Installation

### Option 1: Home Assistant 2026.11+ Marketplace (Recommended)

1. Open **Settings → Marketplace** in Home Assistant.
2. Search for **SineRail** and click **Install**.
3. Restart Home Assistant if prompted, then add your device under **Settings → Devices & Services**.

### Option 2: HACS (Custom Repository)

1. Open **HACS → Integrations → ⋮ → Custom repositories**.
2. Add `https://github.com/sinerail/sinerail-homeassistant` with category **Integration**.
3. Install **SineRail** and restart Home Assistant.

### Option 3: Manual Installation

Copy `custom_components/sinerail` into your Home Assistant `/config/custom_components/` directory and restart Home Assistant.

## Configuration

1. Discovered meters appear automatically under **Settings → Devices & Services** via Zeroconf.
2. To add manually, click **Add Integration → SineRail** (or use the badge above), enter your meter's IP address or hostname (e.g. `sinerail-em4-47c4.local`), and enter your admin password if local WebUI authentication is enabled.
3. Click **Configure** on the integration entry to adjust the polling interval (`2`–`60` seconds, default `5` s).

## Using the Bundled Cockpit Card

No manual Lovelace resource setup is required. When adding a dashboard card, choose **SineRail EM4-PoE Cockpit** (or use YAML):

```yaml
type: custom:sinerail-em4-card
view_mode: tabs # tabs | combined | telemetry_only | energy_only | alerts_only | compact
theme: auto     # auto | light | dark
language: auto  # auto | en | zh-CN | zh-TW | de | fr | es | ja | ko
```

## Links

- Hardware & Documentation: https://sinerail.com/docs
- Issue Tracker: https://github.com/sinerail/sinerail-homeassistant/issues
- License: MIT
