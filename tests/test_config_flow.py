"""Tests for SineRailConfigFlow and SineRailOptionsFlow."""

from __future__ import annotations

from ipaddress import ip_address
from unittest.mock import AsyncMock, MagicMock, patch

from homeassistant.const import CONF_HOST, CONF_PASSWORD, CONF_PORT
from homeassistant.data_entry_flow import FlowResultType
try:
    from homeassistant.helpers.service_info.zeroconf import ZeroconfServiceInfo
except ImportError:  # Home Assistant < 2025.1 compatibility
    from homeassistant.components.zeroconf import ZeroconfServiceInfo  # type: ignore[no-redef]

from custom_components.sinerail.api import (
    SineRailAuthError,
    SineRailConnectionError,
    derive_device_meta,
)
from custom_components.sinerail.config_flow import SineRailConfigFlow, SineRailOptionsFlow
from custom_components.sinerail.const import CONF_SCAN_INTERVAL

from .conftest import SAMPLE_STATUS


def _make_flow() -> SineRailConfigFlow:
    flow = SineRailConfigFlow()
    flow.hass = MagicMock()
    flow.context = {}
    flow.async_set_unique_id = AsyncMock()
    flow._abort_if_unique_id_configured = MagicMock()
    return flow


async def test_user_flow_normalizes_http_url() -> None:
    flow = _make_flow()
    meta = derive_device_meta(SAMPLE_STATUS, "10.2.18.119")
    with patch(
        "custom_components.sinerail.config_flow._async_probe_device",
        new=AsyncMock(return_value=(meta, False)),
    ) as probe:
        result = await flow.async_step_user({CONF_HOST: "http://10.2.18.119/", CONF_PORT: 80})

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"] == {CONF_HOST: "10.2.18.119", CONF_PORT: 80}
    assert probe.await_args.args[1] == "10.2.18.119"
    assert probe.await_args.args[2] == 80


async def test_user_flow_no_auth_creates_entry() -> None:
    flow = _make_flow()
    meta = derive_device_meta(SAMPLE_STATUS, "10.2.18.119")
    with patch(
        "custom_components.sinerail.config_flow._async_probe_device",
        new=AsyncMock(return_value=(meta, False)),
    ):
        result = await flow.async_step_user({CONF_HOST: "10.2.18.119", CONF_PORT: 80})

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == "SineRail EM4-PoE (sinerail-em4-47c4)"
    assert result["data"] == {CONF_HOST: "10.2.18.119", CONF_PORT: 80}
    flow.async_set_unique_id.assert_awaited_once_with(meta.anchor)


async def test_user_flow_prompts_auth_when_required() -> None:
    flow = _make_flow()
    meta = derive_device_meta(SAMPLE_STATUS, "10.2.18.119")
    with patch(
        "custom_components.sinerail.config_flow._async_probe_device",
        new=AsyncMock(return_value=(meta, True)),
    ):
        step1 = await flow.async_step_user({CONF_HOST: "10.2.18.119", CONF_PORT: 80})
    assert step1["type"] is FlowResultType.FORM
    assert step1["step_id"] == "auth"

    with patch(
        "custom_components.sinerail.config_flow._async_probe_device",
        new=AsyncMock(return_value=(meta, False)),
    ):
        step2 = await flow.async_step_auth({CONF_PASSWORD: "secret"})
    assert step2["type"] is FlowResultType.CREATE_ENTRY
    assert step2["data"][CONF_PASSWORD] == "secret"


async def test_user_flow_errors() -> None:
    flow = _make_flow()
    with patch(
        "custom_components.sinerail.config_flow._async_probe_device",
        new=AsyncMock(side_effect=SineRailConnectionError("offline")),
    ):
        res = await flow.async_step_user({CONF_HOST: "10.2.18.99"})
    assert res["type"] is FlowResultType.FORM
    assert res["errors"] == {"base": "cannot_connect"}

    with patch(
        "custom_components.sinerail.config_flow._async_probe_device",
        new=AsyncMock(side_effect=SineRailAuthError("bad pw")),
    ):
        res2 = await flow.async_step_user({CONF_HOST: "10.2.18.119", CONF_PASSWORD: "wrong"})
    assert res2["type"] is FlowResultType.FORM
    assert res2["errors"] == {"base": "invalid_auth"}


async def test_zeroconf_discovery_and_confirm() -> None:
    flow = _make_flow()
    meta = derive_device_meta(SAMPLE_STATUS, "10.2.18.119")
    info = ZeroconfServiceInfo(
        ip_address=ip_address("10.2.18.119"),
        ip_addresses=[ip_address("10.2.18.119")],
        port=80,
        hostname="sinerail-em4-47c4.local.",
        type="_http._tcp.local.",
        name="SineRail EM4-PoE WebUI._http._tcp.local.",
        properties={"vendor": "SineRail", "model": "EM4-PoE"},
    )
    with patch(
        "custom_components.sinerail.config_flow._async_probe_device",
        new=AsyncMock(return_value=(meta, True)),
    ):
        res = await flow.async_step_zeroconf(info)
    assert res["type"] is FlowResultType.FORM
    assert res["step_id"] == "zeroconf_confirm"
    assert flow.context["title_placeholders"] == {"name": "sinerail-em4-47c4"}


async def test_options_flow_updates_scan_interval() -> None:
    opt = SineRailOptionsFlow()
    entry = MagicMock()
    entry.options = {CONF_SCAN_INTERVAL: 5}
    with patch.object(type(opt), "config_entry", new=entry, create=True):
        form = await opt.async_step_init()
        assert form["type"] is FlowResultType.FORM
        created = await opt.async_step_init({CONF_SCAN_INTERVAL: 10})
    assert created["type"] is FlowResultType.CREATE_ENTRY
    assert created["data"] == {CONF_SCAN_INTERVAL: 10}
