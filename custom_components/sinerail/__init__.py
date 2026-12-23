"""The SineRail EM4-PoE integration."""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Any

from homeassistant.components.frontend import add_extra_js_url, remove_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry, ConfigEntryState
from homeassistant.const import CONF_HOST, CONF_PASSWORD, CONF_PORT, Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.typing import ConfigType

from .api import SineRailApiClient, derive_device_meta
from .const import (
    CARD_JS_URL,
    CONF_SCAN_INTERVAL,
    DEFAULT_PORT,
    DEFAULT_SCAN_INTERVAL,
    DOMAIN,
    STATIC_URL_PATH,
)
from .coordinator import SineRailDataUpdateCoordinator

_LOGGER = logging.getLogger(__name__)

type SineRailConfigEntry = ConfigEntry[SineRailDataUpdateCoordinator]

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

PLATFORMS: list[Platform] = [
    Platform.SENSOR,
    Platform.BINARY_SENSOR,
    Platform.BUTTON,
    Platform.EVENT,
    Platform.UPDATE,
]

_STATIC_REGISTERED_KEY = f"{DOMAIN}_static_registered"
_CARD_URL_REGISTERED_KEY = f"{DOMAIN}_card_url_registered"


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register static path for the bundled SineRail Cockpit Lovelace card."""
    if not hass.data.get(_STATIC_REGISTERED_KEY):
        www_dir = Path(__file__).parent / "www"
        if www_dir.is_dir():
            await hass.http.async_register_static_paths(
                [StaticPathConfig(STATIC_URL_PATH, str(www_dir), False)]
            )
            hass.data[_STATIC_REGISTERED_KEY] = True
            _LOGGER.debug("Registered static assets path %s -> %s", STATIC_URL_PATH, www_dir)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: SineRailConfigEntry) -> bool:
    """Set up SineRail EM4-PoE from a config entry."""
    host: str = entry.data[CONF_HOST]
    port: int = int(entry.data.get(CONF_PORT, DEFAULT_PORT))
    password: str | None = entry.data.get(CONF_PASSWORD) or None
    scan_interval: int = int(entry.options.get(CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL))

    session = async_get_clientsession(hass)
    api = SineRailApiClient(host=host, session=session, port=port, password=password)

    # Probe status first to anchor DeviceInfo metadata cleanly even if telemetry requires login
    initial_meta = derive_device_meta({"hostname": host}, host)
    coordinator = SineRailDataUpdateCoordinator(
        hass=hass,
        api=api,
        device_meta=initial_meta,
        scan_interval=scan_interval,
    )

    await coordinator.async_config_entry_first_refresh()
    if coordinator.data and coordinator.data.status:
        # Preserve persisted config entry unique_id as device anchor if already set
        meta = derive_device_meta(coordinator.data.status, host)
        if entry.unique_id and entry.unique_id != meta.anchor:
            meta = derive_device_meta(
                {**coordinator.data.status, "mac": meta.mac or ""}, host
            )
            coordinator.device_meta = meta.__class__(
                anchor=entry.unique_id,
                hostname=meta.hostname,
                mac=meta.mac,
                fw_version=meta.fw_version,
                hw_version=meta.hw_version,
                serial_number=meta.serial_number,
                model=meta.model,
            )
        else:
            coordinator.device_meta = meta

    entry.runtime_data = coordinator

    # Ensure static path is registered even if entry is reloaded standalone in tests
    if not hass.data.get(_STATIC_REGISTERED_KEY):
        await async_setup(hass, {})

    if not hass.data.get(_CARD_URL_REGISTERED_KEY):
        add_extra_js_url(hass, CARD_JS_URL)
        hass.data[_CARD_URL_REGISTERED_KEY] = True

    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    entry.async_on_unload(entry.add_update_listener(_async_options_updated))
    return True


async def _async_options_updated(hass: HomeAssistant, entry: SineRailConfigEntry) -> None:
    """Reload entry when polling interval or options change."""
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: SineRailConfigEntry) -> bool:
    """Unload a SineRail EM4-PoE config entry and clean up frontend JS if last."""
    unload_ok = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unload_ok:
        other_loaded = [
            e
            for e in hass.config_entries.async_entries(DOMAIN)
            if e.entry_id != entry.entry_id and e.state is ConfigEntryState.LOADED
        ]
        if not other_loaded and hass.data.get(_CARD_URL_REGISTERED_KEY):
            remove_extra_js_url(hass, CARD_JS_URL)
            hass.data.pop(_CARD_URL_REGISTERED_KEY, None)
    return unload_ok


def get_card_url() -> str:
    """Return the registered static URL for the bundled Cockpit card."""
    return CARD_JS_URL


def __getattr__(name: str) -> Any:
    if name == "VERSION":
        from .const import VERSION

        return VERSION
    raise AttributeError(name)
