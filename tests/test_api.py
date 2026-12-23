"""Tests for SineRailApiClient and identity derivation."""

from __future__ import annotations

from unittest.mock import AsyncMock, MagicMock

import aiohttp
from multidict import CIMultiDict
import pytest

from custom_components.sinerail.api import (
    SineRailApiClient,
    SineRailAuthError,
    SineRailAuthLockedError,
    SineRailConnectionError,
    derive_device_meta,
    normalize_host_and_port,
    normalize_mac,
    parse_uptime_from_metrics,
)

from .conftest import SAMPLE_METRICS_TEXT, SAMPLE_STATUS


class _FakeResp:
    def __init__(self, status: int, json_body=None, text_body: str = "", headers=None):
        self.status = status
        self._json = json_body
        self._text = text_body
        self.headers = headers or CIMultiDict()

    async def __aenter__(self):
        return self

    async def __aexit__(self, *args):
        return False

    async def json(self, content_type=None):
        return self._json

    async def text(self):
        return self._text


def test_normalize_host_and_port() -> None:
    assert normalize_host_and_port("10.2.18.119") == ("10.2.18.119", 80)
    assert normalize_host_and_port("http://sinerail-em4-47c4.local/") == ("sinerail-em4-47c4.local", 80)
    assert normalize_host_and_port("https://10.2.18.119:8080/status") == ("10.2.18.119", 8080)
    assert normalize_host_and_port("10.2.18.119:81") == ("10.2.18.119", 81)


def test_normalize_mac_and_derive_meta_priority() -> None:
    assert normalize_mac("AC:A7:04:FC:47:C4") == "aca704fc47c4"
    assert normalize_mac("invalid") is None

    # 1. Explicit MAC always wins when present (future firmware)
    meta_mac = derive_device_meta({**SAMPLE_STATUS, "mac": "AC:A7:04:FC:47:C4"}, "10.2.18.119")
    assert meta_mac.anchor == "aca704fc47c4"
    assert meta_mac.mac == "aca704fc47c4"

    # 2. Valid calibration SN next
    meta_sn = derive_device_meta(SAMPLE_STATUS, "10.2.18.119")
    assert meta_sn.anchor == "sn_sr2612_0001"
    assert meta_sn.mac is None
    assert meta_sn.serial_number == "SR2612-0001"

    # 3. Uncalibrated board falls back to hostname and default HW rev V5.1
    uncal = {**SAMPLE_STATUS, "cal_valid": 0, "cal_sn": "", "cal_hw": ""}
    meta_host = derive_device_meta(uncal, "10.2.18.119")
    assert meta_host.anchor == "sinerail_em4_47c4"
    assert meta_host.hw_version == "V5.1"
    assert meta_host.serial_number is None


def test_parse_uptime_from_metrics() -> None:
    assert parse_uptime_from_metrics(SAMPLE_METRICS_TEXT) == 86421
    assert parse_uptime_from_metrics("no_metric_here 123\n") is None


async def test_api_login_and_relogin_on_401() -> None:
    session = MagicMock(spec=aiohttp.ClientSession)
    sid = "a" * 32
    session.post = MagicMock(
        return_value=_FakeResp(
            200,
            json_body={"ok": True},
            headers=CIMultiDict([("Set-Cookie", f"sr_sid={sid}; HttpOnly; Path=/")]),
        )
    )
    calls: list[dict] = []

    def fake_request(method, url, **kwargs):
        calls.append({"method": method, "url": url, "headers": kwargs.get("headers")})
        if len(calls) == 1:
            return _FakeResp(401, json_body={"error": "Authentication required"})
        return _FakeResp(200, json_body={"p_tot": 123.4})

    session.request = MagicMock(side_effect=fake_request)

    client = SineRailApiClient("10.2.18.119", session, password="secret")
    data = await client.async_get_telemetry()
    assert data["p_tot"] == 123.4
    assert len(calls) == 2
    assert calls[1]["headers"]["Cookie"] == f"sr_sid={sid}"


async def test_api_login_locked_raises_specific_error() -> None:
    session = MagicMock(spec=aiohttp.ClientSession)
    session.post = MagicMock(return_value=_FakeResp(429, json_body={"lock_sec": 30}))
    client = SineRailApiClient("10.2.18.119", session, password="wrong")
    with pytest.raises(SineRailAuthLockedError) as exc_info:
        await client.async_login()
    assert exc_info.value.lock_sec == 30


async def test_api_no_password_401_raises_auth_error() -> None:
    session = MagicMock(spec=aiohttp.ClientSession)
    session.request = MagicMock(return_value=_FakeResp(401, json_body={"error": "auth"}))
    client = SineRailApiClient("10.2.18.119", session)
    with pytest.raises(SineRailAuthError):
        await client.async_get_telemetry()


async def test_api_connection_error() -> None:
    session = MagicMock(spec=aiohttp.ClientSession)
    session.request = MagicMock(side_effect=TimeoutError("timed out"))
    client = SineRailApiClient("10.2.18.119", session)
    with pytest.raises(SineRailConnectionError):
        await client.async_get_status()
