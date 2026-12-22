"""Event platform for SineRail EM4-PoE electrical alarm events."""

from __future__ import annotations

from homeassistant.components.event import EventEntity
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from . import SineRailConfigEntry
from .const import ALARM_EVENT_TYPES
from .coordinator import SineRailDataUpdateCoordinator
from .entity import SineRailEntity


async def async_setup_entry(
    hass: HomeAssistant,
    entry: SineRailConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    """Set up SineRail EM4-PoE alarm event entity."""
    async_add_entities([SineRailAlarmEventEntity(entry.runtime_data)])


class SineRailAlarmEventEntity(SineRailEntity, EventEntity):
    """Emit HA events whenever the meter records a new alarm log entry."""

    _attr_translation_key = "electrical_alarm_event"
    _attr_event_types = ALARM_EVENT_TYPES

    def __init__(self, coordinator: SineRailDataUpdateCoordinator) -> None:
        super().__init__(coordinator, "alarm_event")
        self._last_seq: int | None = self._extract_latest_seq()

    def _extract_latest_entry(self) -> dict | None:
        data = self.coordinator.data
        if not data:
            return None
        log = data.alarms.get("log")
        if isinstance(log, list) and log and isinstance(log[0], dict):
            return log[0]
        return None

    def _extract_latest_seq(self) -> int | None:
        entry = self._extract_latest_entry()
        if entry is None or entry.get("seq") is None:
            return None
        try:
            return int(entry["seq"])
        except (TypeError, ValueError):
            return None

    @callback
    def _handle_coordinator_update(self) -> None:
        """Fire an HA event when a strictly newer alarm seq appears."""
        entry = self._extract_latest_entry()
        if entry is not None and entry.get("seq") is not None:
            try:
                seq = int(entry["seq"])
            except (TypeError, ValueError):
                seq = None
            if seq is not None:
                if self._last_seq is None:
                    self._last_seq = seq
                elif seq > self._last_seq:
                    self._last_seq = seq
                    raw_type = str(entry.get("type") or "unknown")
                    ev_type = raw_type if raw_type in ALARM_EVENT_TYPES else "unknown"
                    self._trigger_event(
                        ev_type,
                        {
                            "seq": seq,
                            "severity": entry.get("sev"),
                            "channel": entry.get("ch"),
                            "value": entry.get("val"),
                            "active": bool(entry.get("act")),
                            "message": str(entry.get("msg") or ""),
                        },
                    )
        super()._handle_coordinator_update()
