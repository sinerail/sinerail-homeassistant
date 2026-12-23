"""Config flow for SineRail EM4-PoE smart energy meters."""

from __future__ import annotations

import logging
from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.const import CONF_HOST, CONF_PASSWORD, CONF_PORT
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
try:
    from homeassistant.helpers.service_info.zeroconf import ZeroconfServiceInfo
except ImportError:  # Home Assistant < 2025.1 compatibility
    from homeassistant.components.zeroconf import ZeroconfServiceInfo  # type: ignore[no-redef]

from .api import (
    SineRailApiClient,
    SineRailAuthError,
    SineRailAuthLockedError,
    SineRailConnectionError,
    SineRailDeviceMeta,
    SineRailError,
    derive_device_meta,
    normalize_host_and_port,
)
from .const import (
    CONF_SCAN_INTERVAL,
    DEFAULT_PORT,
    DEFAULT_SCAN_INTERVAL,
    DOMAIN,
    MAX_SCAN_INTERVAL,
    MIN_SCAN_INTERVAL,
)

_LOGGER = logging.getLogger(__name__)


async def _async_probe_device(
    hass: HomeAssistant,
    host: str,
    port: int,
    password: str | None = None,
) -> tuple[SineRailDeviceMeta, bool]:
    """Probe a SineRail EM4-PoE device.

    Returns `(device_meta, auth_required)`. Raises SineRail errors on failure.
    """
    session = async_get_clientsession(hass)
    client = SineRailApiClient(host=host, session=session, port=port, password=password)

    auth_status = await client.async_get_auth_status()
    status = await client.async_get_status()
    meta = derive_device_meta(status, host)

    needs_auth = auth_status.auth_enabled and not auth_status.readonly_public
    if needs_auth:
        if not password:
            return meta, True
        await client.async_login(password)
        # Confirm authenticated access to telemetry succeeds
        await client.async_get_telemetry()
    else:
        await client.async_get_telemetry()

    return meta, False


class SineRailConfigFlow(ConfigFlow, domain=DOMAIN):
    """Handle a config flow for SineRail EM4-PoE."""

    VERSION = 1

    def __init__(self) -> None:
        self._host: str = ""
        self._port: int = DEFAULT_PORT
        self._discovered_meta: SineRailDeviceMeta | None = None
        self._auth_required: bool = False

    async def async_step_user(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Handle manual setup initiated by the user."""
        errors: dict[str, str] = {}

        if user_input is not None:
            host, port = normalize_host_and_port(
                str(user_input[CONF_HOST]),
                int(user_input.get(CONF_PORT, DEFAULT_PORT)),
            )
            password = (user_input.get(CONF_PASSWORD) or "").strip() or None

            try:
                meta, auth_required = await _async_probe_device(self.hass, host, port, password)
            except SineRailAuthLockedError:
                errors["base"] = "auth_locked"
            except SineRailAuthError:
                errors["base"] = "invalid_auth"
            except SineRailConnectionError:
                errors["base"] = "cannot_connect"
            except Exception:
                _LOGGER.exception("Unexpected error probing SineRail device at %s:%s", host, port)
                errors["base"] = "unknown"
            else:
                await self.async_set_unique_id(meta.anchor)
                self._abort_if_unique_id_configured(
                    updates={CONF_HOST: host, CONF_PORT: port}
                )
                self._host = host
                self._port = port
                self._discovered_meta = meta
                self._auth_required = auth_required

                if auth_required:
                    return await self.async_step_auth()

                data: dict[str, Any] = {CONF_HOST: host, CONF_PORT: port}
                if password:
                    data[CONF_PASSWORD] = password
                return self.async_create_entry(
                    title=f"SineRail {meta.model} ({meta.hostname})",
                    data=data,
                )

        schema = vol.Schema(
            {
                vol.Required(CONF_HOST, default=self._host): str,
                vol.Optional(CONF_PORT, default=self._port or DEFAULT_PORT): vol.All(
                    vol.Coerce(int), vol.Range(min=1, max=65535)
                ),
                vol.Optional(CONF_PASSWORD, default=""): str,
            }
        )
        return self.async_show_form(step_id="user", data_schema=schema, errors=errors)

    async def async_step_auth(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Prompt for local WebUI password when authentication is enabled on the meter."""
        errors: dict[str, str] = {}
        meta = self._discovered_meta

        if user_input is not None:
            password = str(user_input.get(CONF_PASSWORD) or "").strip()
            try:
                meta, still_needed = await _async_probe_device(
                    self.hass, self._host, self._port, password
                )
            except SineRailAuthLockedError:
                errors["base"] = "auth_locked"
            except SineRailAuthError:
                errors["base"] = "invalid_auth"
            except SineRailConnectionError:
                errors["base"] = "cannot_connect"
            else:
                if still_needed:
                    errors["base"] = "invalid_auth"
                else:
                    return self.async_create_entry(
                        title=f"SineRail {meta.model} ({meta.hostname})",
                        data={
                            CONF_HOST: self._host,
                            CONF_PORT: self._port,
                            CONF_PASSWORD: password,
                        },
                    )

        name = meta.hostname if meta else self._host
        return self.async_show_form(
            step_id="auth",
            data_schema=vol.Schema({vol.Required(CONF_PASSWORD): str}),
            errors=errors,
            description_placeholders={"name": name, "host": self._host},
        )

    async def async_step_zeroconf(
        self, discovery_info: ZeroconfServiceInfo
    ) -> ConfigFlowResult:
        """Handle Zeroconf mDNS discovery (`_http._tcp.local.`)."""
        host = discovery_info.host
        port = discovery_info.port or DEFAULT_PORT

        try:
            meta, auth_required = await _async_probe_device(self.hass, host, port, None)
        except SineRailError:
            return self.async_abort(reason="cannot_connect")
        except Exception:
            _LOGGER.exception("Unexpected error during Zeroconf probe for %s", host)
            return self.async_abort(reason="cannot_connect")

        await self.async_set_unique_id(meta.anchor)
        self._abort_if_unique_id_configured(updates={CONF_HOST: host, CONF_PORT: port})

        self._host = host
        self._port = port
        self._discovered_meta = meta
        self._auth_required = auth_required
        self.context["title_placeholders"] = {"name": meta.hostname}

        return await self.async_step_zeroconf_confirm()

    async def async_step_zeroconf_confirm(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Confirm adding a discovered SineRail EM4-PoE device."""
        meta = self._discovered_meta
        assert meta is not None
        errors: dict[str, str] = {}

        if user_input is not None:
            password = (user_input.get(CONF_PASSWORD) or "").strip() or None
            if self._auth_required:
                try:
                    meta, still_needed = await _async_probe_device(
                        self.hass, self._host, self._port, password
                    )
                    if still_needed:
                        errors["base"] = "invalid_auth"
                except SineRailAuthLockedError:
                    errors["base"] = "auth_locked"
                except SineRailAuthError:
                    errors["base"] = "invalid_auth"
                except SineRailConnectionError:
                    errors["base"] = "cannot_connect"

            if not errors:
                data: dict[str, Any] = {CONF_HOST: self._host, CONF_PORT: self._port}
                if password:
                    data[CONF_PASSWORD] = password
                return self.async_create_entry(
                    title=f"SineRail {meta.model} ({meta.hostname})",
                    data=data,
                )

        schema = (
            vol.Schema({vol.Required(CONF_PASSWORD): str})
            if self._auth_required
            else vol.Schema({})
        )
        return self.async_show_form(
            step_id="zeroconf_confirm",
            data_schema=schema,
            errors=errors,
            description_placeholders={"name": meta.hostname, "host": self._host},
        )

    async def async_step_reauth(
        self, entry_data: dict[str, Any]
    ) -> ConfigFlowResult:
        """Handle re-authentication when the device password changed."""
        self._host = entry_data[CONF_HOST]
        self._port = int(entry_data.get(CONF_PORT, DEFAULT_PORT))
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Prompt user for updated local admin password."""
        errors: dict[str, str] = {}
        entry = self._get_reauth_entry()

        if user_input is not None:
            password = str(user_input.get(CONF_PASSWORD) or "").strip()
            try:
                await _async_probe_device(self.hass, self._host, self._port, password)
            except SineRailAuthLockedError:
                errors["base"] = "auth_locked"
            except SineRailAuthError:
                errors["base"] = "invalid_auth"
            except SineRailConnectionError:
                errors["base"] = "cannot_connect"
            else:
                return self.async_update_reload_and_abort(
                    entry,
                    data_updates={CONF_PASSWORD: password},
                )

        return self.async_show_form(
            step_id="reauth_confirm",
            data_schema=vol.Schema({vol.Required(CONF_PASSWORD): str}),
            errors=errors,
            description_placeholders={"host": self._host},
        )

    async def async_step_reconfigure(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Allow changing host, port, or password for an existing entry."""
        entry = self._get_reconfigure_entry()
        errors: dict[str, str] = {}

        if user_input is not None:
            host, port = normalize_host_and_port(
                str(user_input[CONF_HOST]),
                int(user_input.get(CONF_PORT, DEFAULT_PORT)),
            )
            raw_pw = str(user_input.get(CONF_PASSWORD) or "").strip()
            password = raw_pw if raw_pw else entry.data.get(CONF_PASSWORD)

            try:
                meta, auth_required = await _async_probe_device(self.hass, host, port, password)
                if auth_required:
                    errors["base"] = "invalid_auth"
            except SineRailAuthLockedError:
                errors["base"] = "auth_locked"
            except SineRailAuthError:
                errors["base"] = "invalid_auth"
            except SineRailConnectionError:
                errors["base"] = "cannot_connect"
            else:
                if not errors:
                    if entry.unique_id and meta.anchor != entry.unique_id:
                        await self.async_set_unique_id(meta.anchor)
                        self._abort_if_unique_id_mismatch(reason="wrong_device")
                    data_updates: dict[str, Any] = {CONF_HOST: host, CONF_PORT: port}
                    if raw_pw:
                        data_updates[CONF_PASSWORD] = raw_pw
                    return self.async_update_reload_and_abort(
                        entry,
                        data_updates=data_updates,
                    )

        schema = vol.Schema(
            {
                vol.Required(CONF_HOST, default=entry.data.get(CONF_HOST, "")): str,
                vol.Optional(
                    CONF_PORT, default=entry.data.get(CONF_PORT, DEFAULT_PORT)
                ): vol.All(vol.Coerce(int), vol.Range(min=1, max=65535)),
                vol.Optional(CONF_PASSWORD, default=""): str,
            }
        )
        return self.async_show_form(
            step_id="reconfigure",
            data_schema=schema,
            errors=errors,
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: Any) -> SineRailOptionsFlow:
        """Return options flow handler."""
        return SineRailOptionsFlow()


class SineRailOptionsFlow(OptionsFlow):
    """Manage polling interval options for SineRail EM4-PoE."""

    async def async_step_init(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        """Configure options."""
        if user_input is not None:
            return self.async_create_entry(data=user_input)

        current = int(self.config_entry.options.get(CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL))
        schema = vol.Schema(
            {
                vol.Required(CONF_SCAN_INTERVAL, default=current): vol.All(
                    vol.Coerce(int),
                    vol.Range(min=MIN_SCAN_INTERVAL, max=MAX_SCAN_INTERVAL),
                )
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema)
