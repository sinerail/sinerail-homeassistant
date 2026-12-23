"""Async HTTP API client for SineRail EM4-PoE smart energy meters."""

from __future__ import annotations

import asyncio
from dataclasses import dataclass, field
import re
from typing import Any
from urllib.parse import urlsplit

import aiohttp

from .const import DEFAULT_HW_VERSION, DEFAULT_PORT, MODEL

_MAC_RE = re.compile(r"^[0-9a-fA-F]{12}$")
_UPTIME_METRIC_RE = re.compile(r"^em4_uptime_seconds\s+([0-9]+(?:\.[0-9]+)?)", re.MULTILINE)
_SR_SID_RE = re.compile(r"sr_sid=([0-9a-fA-F]{32})")


class SineRailError(Exception):
    """Base exception for SineRail API errors."""


class SineRailConnectionError(SineRailError):
    """Raised when the meter cannot be reached or returns malformed data."""


class SineRailAuthError(SineRailError):
    """Raised when authentication fails or a valid session is required."""


class SineRailAuthLockedError(SineRailAuthError):
    """Raised when the meter temporarily locks logins after too many failures."""

    def __init__(self, message: str, lock_sec: int = 0) -> None:
        super().__init__(message)
        self.lock_sec = lock_sec


@dataclass(frozen=True, slots=True)
class SineRailAuthStatus:
    """Response from GET /api/v1/auth/status."""

    auth_enabled: bool = False
    authenticated: bool = False
    readonly_public: bool = False
    lock_sec: int = 0
    portal_active: bool = False


@dataclass(frozen=True, slots=True)
class SineRailDeviceMeta:
    """Normalized identity metadata derived from GET /api/v1/status."""

    anchor: str
    hostname: str
    mac: str | None
    fw_version: str
    hw_version: str
    serial_number: str | None
    model: str = MODEL


@dataclass(slots=True)
class SineRailData:
    """Aggregated payload returned by one coordinator polling cycle."""

    status: dict[str, Any] = field(default_factory=dict)
    telemetry: dict[str, Any] = field(default_factory=dict)
    alarms: dict[str, Any] = field(default_factory=dict)
    energy_stats: dict[str, Any] = field(default_factory=dict)
    ota: dict[str, Any] = field(default_factory=dict)
    uptime_s: int | None = None


def normalize_mac(raw: str | None) -> str | None:
    """Return lowercase 12-char hex MAC without separators, or None if invalid."""
    if not raw:
        return None
    cleaned = re.sub(r"[^0-9a-fA-F]", "", raw)
    if not _MAC_RE.match(cleaned):
        return None
    return cleaned.lower()


def normalize_host_and_port(raw_host: str, port: int = DEFAULT_PORT) -> tuple[str, int]:
    """Strip scheme, path, query, and extract optional port from user-entered host."""
    cleaned = raw_host.strip()
    if not cleaned:
        return "", int(port)
    parse_target = cleaned if "://" in cleaned else f"http://{cleaned}"
    parsed = urlsplit(parse_target)
    host = (parsed.hostname or "").strip().rstrip("/")
    resolved_port = int(port)
    if parsed.port is not None and resolved_port == DEFAULT_PORT:
        resolved_port = parsed.port
    return host or cleaned.rstrip("/"), resolved_port


def _slugify_anchor(raw: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", raw.strip().lower()).strip("_")


def derive_device_meta(status: dict[str, Any], host: str) -> SineRailDeviceMeta:
    """Derive a stable unique identifier anchor and DeviceInfo metadata.

    Firmware v1.0.0-m7 does not yet expose full 6-byte `mac` in unauthenticated
    `/api/v1/status`. When `mac` is present (future firmware), it always wins.
    Otherwise fall back to calibrated `cal_sn` -> `hostname` -> `host`.
    """
    mac = normalize_mac(status.get("mac"))
    hostname_raw = str(status.get("hostname") or "").strip()
    hostname = hostname_raw.removesuffix(".local") if hostname_raw else host
    cal_valid = bool(status.get("cal_valid"))
    sn_raw = str(status.get("cal_sn") or "").strip()
    serial_number = sn_raw if (cal_valid and sn_raw) else None
    hw_raw = str(status.get("cal_hw") or "").strip()
    hw_version = hw_raw if hw_raw else DEFAULT_HW_VERSION
    fw_version = str(status.get("fw") or "unknown").strip()

    if mac:
        anchor = mac
    elif serial_number:
        anchor = f"sn_{_slugify_anchor(serial_number)}"
    elif hostname_raw:
        anchor = _slugify_anchor(hostname)
    else:
        anchor = _slugify_anchor(host)

    return SineRailDeviceMeta(
        anchor=anchor or "em4_poe",
        hostname=hostname or anchor,
        mac=mac,
        fw_version=fw_version,
        hw_version=hw_version,
        serial_number=serial_number,
        model=MODEL,
    )


def parse_uptime_from_metrics(text: str) -> int | None:
    """Extract `em4_uptime_seconds` integer from Prometheus /metrics text."""
    match = _UPTIME_METRIC_RE.search(text)
    if not match:
        return None
    try:
        return int(float(match.group(1)))
    except ValueError:
        return None


def _extract_sid_from_headers(headers: Any) -> str | None:
    """Parse `sr_sid` 32-char hex session token from HTTP Set-Cookie headers."""
    values: list[str]
    if hasattr(headers, "getall"):
        values = list(headers.getall("Set-Cookie", []))
    else:
        val = headers.get("Set-Cookie") if headers else None
        values = [val] if isinstance(val, str) else []
    for header in values:
        match = _SR_SID_RE.search(header)
        if match:
            return match.group(1)
    return None


class SineRailApiClient:
    """Lightweight async HTTP client for a single SineRail EM4-PoE device."""

    def __init__(
        self,
        host: str,
        session: aiohttp.ClientSession,
        port: int = DEFAULT_PORT,
        password: str | None = None,
        timeout: float = 10.0,
    ) -> None:
        self._host, self._port = normalize_host_and_port(host, int(port))
        self._session = session
        self._password = password or None
        self._timeout = aiohttp.ClientTimeout(total=timeout)
        self._sid: str | None = None
        self._login_lock = asyncio.Lock()

    @property
    def host(self) -> str:
        """Return configured device host."""
        return self._host

    @property
    def port(self) -> int:
        """Return configured device port."""
        return self._port

    @property
    def base_url(self) -> str:
        """Return HTTP base URL for the device."""
        if self._port == DEFAULT_PORT:
            return f"http://{self._host}"
        return f"http://{self._host}:{self._port}"

    @property
    def has_password(self) -> bool:
        """Return True if an admin password is stored."""
        return bool(self._password)

    def _auth_headers(self) -> dict[str, str]:
        if self._sid:
            return {"Cookie": f"sr_sid={self._sid}"}
        return {}

    async def async_get_auth_status(self) -> SineRailAuthStatus:
        """Fetch unauthenticated local admin auth configuration."""
        data = await self._async_request_json("GET", "/api/v1/auth/status", allow_relogin=False)
        return SineRailAuthStatus(
            auth_enabled=bool(data.get("auth_enabled")),
            authenticated=bool(data.get("authenticated")),
            readonly_public=bool(data.get("readonly_public")),
            lock_sec=int(data.get("lock_sec") or 0),
            portal_active=bool(data.get("portal_active")),
        )

    async def async_login(self, password: str | None = None) -> str:
        """Authenticate against POST /api/v1/auth/login and store session token."""
        pw = self._password if password is None else password
        if not pw:
            raise SineRailAuthError("Admin password required")

        async with self._login_lock:
            url = f"{self.base_url}/api/v1/auth/login"
            try:
                async with self._session.post(
                    url,
                    json={"password": pw},
                    timeout=self._timeout,
                ) as resp:
                    if resp.status == 429:
                        try:
                            body = await resp.json(content_type=None)
                            lock_sec = int(body.get("lock_sec") or 0)
                        except (aiohttp.ContentTypeError, ValueError, TypeError):
                            lock_sec = 0
                        raise SineRailAuthLockedError(
                            f"Too many failed login attempts (locked {lock_sec}s)",
                            lock_sec=lock_sec,
                        )
                    if resp.status in (401, 403):
                        raise SineRailAuthError("Invalid admin password")
                    if resp.status >= 400:
                        raise SineRailConnectionError(
                            f"Unexpected HTTP {resp.status} during login"
                        )
                    sid = _extract_sid_from_headers(resp.headers)
                    if not sid:
                        raise SineRailAuthError("Login succeeded without sr_sid session cookie")
                    self._sid = sid
                    self._password = pw
                    return sid
            except SineRailError:
                raise
            except (aiohttp.ClientError, TimeoutError, OSError) as err:
                raise SineRailConnectionError(f"Failed to reach {self._host}: {err}") from err

    async def async_get_status(self) -> dict[str, Any]:
        """Fetch unauthenticated hardware and network status."""
        return await self._async_request_json("GET", "/api/v1/status", allow_relogin=False)

    async def async_get_telemetry(self) -> dict[str, Any]:
        """Fetch live telemetry snapshot."""
        return await self._async_request_json("GET", "/api/v1/telemetry")

    async def async_get_alarms(self) -> dict[str, Any]:
        """Fetch electrical alarm bitmask, reasons, and latest log."""
        return await self._async_request_json("GET", "/api/v1/alarms")

    async def async_get_energy_stats(self) -> dict[str, Any]:
        """Fetch billing, per-phase energy, solar, and 15-min demand stats."""
        return await self._async_request_json("GET", "/api/v1/energy/stats")

    async def async_get_ota_status(self, refresh: bool = False) -> dict[str, Any]:
        """Best-effort fetch of online OTA check status from /api/v1/ota/check."""
        path = "/api/v1/ota/check?refresh=1" if refresh else "/api/v1/ota/check"
        try:
            return await self._async_request_json("GET", path)
        except SineRailError:
            return {}

    async def async_install_ota(self) -> dict[str, Any]:
        """Trigger online OTA firmware installation via POST /api/v1/ota/install."""
        return await self._async_request_json("POST", "/api/v1/ota/install")

    async def async_get_uptime_seconds(self) -> int | None:
        """Best-effort read of em4_uptime_seconds from Prometheus /metrics."""
        url = f"{self.base_url}/metrics"
        try:
            async with self._session.get(
                url,
                headers=self._auth_headers(),
                timeout=self._timeout,
            ) as resp:
                if resp.status != 200:
                    return None
                text = await resp.text()
                return parse_uptime_from_metrics(text)
        except (aiohttp.ClientError, TimeoutError, OSError):
            return None

    async def async_fetch_all(self) -> SineRailData:
        """Poll all device endpoints sequentially to avoid spiking ESP32 httpd sockets."""
        status = await self.async_get_status()
        telemetry = await self.async_get_telemetry()
        alarms = await self.async_get_alarms()
        energy_stats = await self.async_get_energy_stats()
        ota = await self.async_get_ota_status()
        uptime_s = await self.async_get_uptime_seconds()
        return SineRailData(
            status=status,
            telemetry=telemetry,
            alarms=alarms,
            energy_stats=energy_stats,
            ota=ota,
            uptime_s=uptime_s,
        )

    async def async_send_action(self, action: str) -> dict[str, Any]:
        """Execute a remote maintenance action via POST /api/v1/action."""
        return await self._async_request_json(
            "POST",
            "/api/v1/action",
            payload={"action": action},
        )

    async def _async_request_json(
        self,
        method: str,
        path: str,
        payload: dict[str, Any] | None = None,
        allow_relogin: bool = True,
    ) -> dict[str, Any]:
        url = f"{self.base_url}{path}"
        headers = self._auth_headers()
        try:
            async with self._session.request(
                method,
                url,
                json=payload,
                headers=headers,
                timeout=self._timeout,
            ) as resp:
                if resp.status == 401:
                    self._sid = None
                    if allow_relogin and self._password:
                        await self.async_login()
                        return await self._async_request_json(
                            method, path, payload=payload, allow_relogin=False
                        )
                    raise SineRailAuthError(f"Authentication required for {path}")
                if resp.status == 403:
                    raise SineRailAuthError(f"Access denied for {path}")
                if resp.status >= 400:
                    raise SineRailConnectionError(
                        f"HTTP {resp.status} from {self._host}{path}"
                    )
                data = await resp.json(content_type=None)
                if not isinstance(data, dict):
                    raise SineRailConnectionError(
                        f"Expected JSON object from {self._host}{path}"
                    )
                return data
        except SineRailError:
            raise
        except (aiohttp.ClientError, TimeoutError, OSError, ValueError) as err:
            raise SineRailConnectionError(f"Error communicating with {self._host}: {err}") from err
