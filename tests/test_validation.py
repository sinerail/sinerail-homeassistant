"""Repository compliance tests for HA 2026 Marketplace / HACS."""

from __future__ import annotations

import json
import shutil
import subprocess
from pathlib import Path

from PIL import Image
import pytest

ROOT = Path(__file__).resolve().parent.parent
COMP = ROOT / "custom_components" / "sinerail"
BRAND = COMP / "brand"


def test_manifest_and_hacs_json_compliance() -> None:
    manifest = json.loads((COMP / "manifest.json").read_text(encoding="utf-8"))
    keys = list(manifest.keys())
    assert keys[:2] == ["domain", "name"]
    assert keys[2:] == sorted(keys[2:]), f"manifest keys unsorted: {keys[2:]}"
    assert manifest["domain"] == "sinerail"
    assert manifest["config_flow"] is True
    assert manifest["iot_class"] == "local_polling"
    assert manifest["integration_type"] == "device"
    assert manifest["categories"] == ["energy.meters_monitoring"]
    assert manifest["dependencies"] == ["frontend", "http"]
    assert not (COMP / "strings.json").exists(), "Custom integrations must not include strings.json"

    hacs = json.loads((ROOT / "hacs.json").read_text(encoding="utf-8"))
    assert hacs["name"] == "SineRail"
    assert hacs["render_readme"] is True
    assert "homeassistant" in hacs


def test_translations_key_parity() -> None:
    en = json.loads((COMP / "translations" / "en.json").read_text(encoding="utf-8"))
    zh = json.loads((COMP / "translations" / "zh-Hans.json").read_text(encoding="utf-8"))

    def collect_keys(obj: dict, prefix: str = "") -> set[str]:
        out: set[str] = set()
        for k, v in obj.items():
            full = f"{prefix}.{k}" if prefix else k
            if isinstance(v, dict):
                out |= collect_keys(v, full)
            else:
                out.add(full)
        return out

    assert collect_keys(en) == collect_keys(zh)


def test_brand_assets_dimensions_and_alpha() -> None:
    expected = {
        "icon.png": (256, 256),
        "icon@2x.png": (512, 512),
        "dark_icon.png": (256, 256),
        "dark_icon@2x.png": (512, 512),
        "logo.png": (1024, 256),
        "logo@2x.png": (2048, 512),
        "dark_logo.png": (1024, 256),
        "dark_logo@2x.png": (2048, 512),
    }
    for name, size in expected.items():
        path = BRAND / name
        assert path.exists(), f"Missing brand asset: {name}"
        with Image.open(path) as img:
            assert img.mode == "RGBA", f"{name} must be RGBA"
            assert img.size == size, f"{name} expected {size}, got {img.size}"
            assert img.getpixel((0, 0))[3] == 0, f"{name} corner must be transparent"
            assert img.getbbox() is not None, f"{name} must not be empty"


def test_bundled_cockpit_card_exists() -> None:
    card = COMP / "www" / "sinerail-em4-cockpit-card.js"
    assert card.exists()
    content = card.read_text(encoding="utf-8")
    assert "customElements.get('sinerail-em4-card')" in content


def test_bundled_cockpit_card_runtime_render() -> None:
    """Smoke-test the Cockpit card and editor inside a minimal Node DOM shim."""
    node = shutil.which("node")
    if not node:
        pytest.skip("node binary not available")

    card = COMP / "www" / "sinerail-em4-cockpit-card.js"
    script = r"""
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');

const cardPath = process.argv[1];
const code = fs.readFileSync(cardPath, 'utf8');

class ClassList {
  constructor() { this._set = new Set(); }
  add(...xs) { xs.forEach(x => x && this._set.add(x)); }
  remove(...xs) { xs.forEach(x => this._set.delete(x)); }
  toggle(x, force) {
    if (force === undefined) {
      if (this._set.has(x)) { this._set.delete(x); return false; }
      this._set.add(x); return true;
    }
    if (force) { this._set.add(x); return true; }
    this._set.delete(x); return false;
  }
  contains(x) { return this._set.has(x); }
}

class FakeEl {
  constructor(tag = 'div', owner = null) {
    this.tagName = String(tag).toUpperCase();
    this._owner = owner;
    this.style = { setProperty() {}, getPropertyValue() { return ''; } };
    this.classList = new ClassList();
    this.className = '';
    this.textContent = '';
    this.value = '';
    this.checked = false;
    this.disabled = false;
    this._innerHTML = '';
    this._attrs = {};
    this._listeners = {};
    this.clientWidth = 640;
    this.clientHeight = 200;
    this.offsetWidth = 640;
    this.offsetHeight = 200;
  }
  set innerHTML(html) {
    this._innerHTML = String(html || '');
    if (this._owner && typeof this._owner._registerIds === 'function') {
      this._owner._registerIds(this._innerHTML);
    }
  }
  get innerHTML() { return this._innerHTML; }
  setAttribute(k, v) {
    this._attrs[k] = String(v);
    if (k === 'id' && this._owner) this._owner._ids.set(String(v), this);
  }
  getAttribute(k) { return Object.prototype.hasOwnProperty.call(this._attrs, k) ? this._attrs[k] : null; }
  removeAttribute(k) { delete this._attrs[k]; }
  hasAttribute(k) { return Object.prototype.hasOwnProperty.call(this._attrs, k); }
  addEventListener(ev, fn) {
    (this._listeners[ev] = this._listeners[ev] || []).push(fn);
  }
  removeEventListener() {}
  dispatchEvent() { return true; }
  querySelectorAll() { return []; }
  querySelector() { return null; }
  getBoundingClientRect() { return { width: 640, height: 200, top: 0, left: 0 }; }
  getContext() {
    return new Proxy({}, {
      get: (_t, prop) => {
        if (prop === 'measureText') return () => ({ width: 20 });
        return () => {};
      }
    });
  }
}

class FakeShadowRoot {
  constructor() {
    this._ids = new Map();
    this._innerHTML = '';
    this.host = null;
  }
  _registerIds(html) {
    const re = /\bid=["']([^"']+)["']/g;
    let m;
    while ((m = re.exec(html)) !== null) {
      if (!this._ids.has(m[1])) {
        const el = new FakeEl('div', this);
        el._attrs.id = m[1];
        this._ids.set(m[1], el);
      }
    }
  }
  set innerHTML(html) {
    this._innerHTML = String(html || '');
    this._ids.clear();
    this._registerIds(this._innerHTML);
  }
  get innerHTML() { return this._innerHTML; }
  getElementById(id) {
    if (!this._ids.has(id)) {
      throw new Error(`Missing DOM id in shadowRoot: #${id}`);
    }
    return this._ids.get(id);
  }
  querySelectorAll() { return []; }
  querySelector() { return null; }
}

class FakeHTMLElement extends FakeEl {
  constructor() { super('custom-element'); this.shadowRoot = null; }
  attachShadow() {
    this.shadowRoot = new FakeShadowRoot();
    this.shadowRoot.host = this;
    return this.shadowRoot;
  }
}

const registry = new Map();
const sandbox = {
  console: { info() {}, warn() {}, error() {}, log() {} },
  HTMLElement: FakeHTMLElement,
  CustomEvent: class CustomEvent { constructor(type, init = {}) { this.type = type; Object.assign(this, init); } },
  customElements: {
    get: (name) => registry.get(name),
    define: (name, cls) => registry.set(name, cls),
  },
  window: null,
  document: {
    createElement: (tag) => new FakeEl(tag),
  },
  navigator: { language: 'en-US' },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }),
  requestAnimationFrame: (cb) => cb(),
  setTimeout,
  clearTimeout,
  setInterval: () => 0,
  clearInterval() {},
  ResizeObserver: class ResizeObserver { observe() {} disconnect() {} },
  Intl,
  Date,
  Math,
  Number,
  String,
  Array,
  Object,
  JSON,
  Map,
  Set,
  RegExp,
  Error,
  Promise,
  parseFloat,
  parseInt,
  isFinite,
  isNaN,
  encodeURIComponent,
  decodeURIComponent,
  devicePixelRatio: 1,
};
sandbox.window = sandbox;

vm.runInNewContext(code, sandbox, { filename: cardPath });

const CardCls = registry.get('sinerail-em4-card');
const EditorCls = registry.get('sinerail-em4-card-editor');
assert.ok(CardCls, 'sinerail-em4-card not registered');
assert.ok(EditorCls, 'sinerail-em4-card-editor not registered');

const nowIso = new Date().toISOString();
const httpDevId = 'dev_http_47c4';
const mqttDevId = 'dev_mqtt_47c4';
const mktDevId = 'dev_marketplace_service';

const devices = {
  [httpDevId]: {
    id: httpDevId,
    name: 'SineRail EM4-PoE (sinerail-em4-47c4)',
    manufacturer: 'SineRail',
    model: 'EM4-PoE',
    sw_version: '1.0.0-m7',
    hw_version: 'V5.1',
    identifiers: [['sinerail', 'sinerail_em4_47c4']],
    entry_type: null,
  },
  [mqttDevId]: {
    id: mqttDevId,
    name: 'SineRail EM4-PoE (sinerail-em4-47c4)',
    manufacturer: 'SineRail',
    model: 'EM4-PoE',
    sw_version: '1.0.0-m7',
    hw_version: 'V5.1',
    identifiers: [['mqtt', 'sinerail_em4_47c4']],
    entry_type: null,
  },
  [mktDevId]: {
    id: mktDevId,
    name: 'SineRail',
    manufacturer: 'SineRail',
    model: 'integration',
    sw_version: '1.0.2',
    identifiers: [['marketplace', 'sinerail/sinerail-homeassistant']],
    entry_type: 'service',
  },
};

const mkEnt = (entity_id, device_id, platform, unique_id) => ({
  entity_id,
  device_id,
  platform,
  unique_id,
});

const entities = {
  'sensor.em4_total_active_power': mkEnt('sensor.em4_total_active_power', httpDevId, 'sinerail', 'sinerail_em4_47c4_p_tot'),
  'sensor.em4_total_reactive_power': mkEnt('sensor.em4_total_reactive_power', httpDevId, 'sinerail', 'sinerail_em4_47c4_q_tot'),
  'sensor.em4_total_apparent_power': mkEnt('sensor.em4_total_apparent_power', httpDevId, 'sinerail', 'sinerail_em4_47c4_s_tot'),
  'sensor.em4_system_pf': mkEnt('sensor.em4_system_pf', httpDevId, 'sinerail', 'sinerail_em4_47c4_pf_tot'),
  'sensor.em4_freq': mkEnt('sensor.em4_freq', httpDevId, 'sinerail', 'sinerail_em4_47c4_freq'),
  'sensor.em4_l1_v': mkEnt('sensor.em4_l1_v', httpDevId, 'sinerail', 'sinerail_em4_47c4_u0'),
  'sensor.em4_l2_v': mkEnt('sensor.em4_l2_v', httpDevId, 'sinerail', 'sinerail_em4_47c4_u1'),
  'sensor.em4_l3_v': mkEnt('sensor.em4_l3_v', httpDevId, 'sinerail', 'sinerail_em4_47c4_u2'),
  'sensor.em4_l1_i': mkEnt('sensor.em4_l1_i', httpDevId, 'sinerail', 'sinerail_em4_47c4_i0'),
  'sensor.em4_l2_i': mkEnt('sensor.em4_l2_i', httpDevId, 'sinerail', 'sinerail_em4_47c4_i1'),
  'sensor.em4_l3_i': mkEnt('sensor.em4_l3_i', httpDevId, 'sinerail', 'sinerail_em4_47c4_i2'),
  'sensor.em4_n_i': mkEnt('sensor.em4_n_i', httpDevId, 'sinerail', 'sinerail_em4_47c4_i3'),
  'sensor.em4_l1_p': mkEnt('sensor.em4_l1_p', httpDevId, 'sinerail', 'sinerail_em4_47c4_p0'),
  'sensor.em4_l2_p': mkEnt('sensor.em4_l2_p', httpDevId, 'sinerail', 'sinerail_em4_47c4_p1'),
  'sensor.em4_l3_p': mkEnt('sensor.em4_l3_p', httpDevId, 'sinerail', 'sinerail_em4_47c4_p2'),
  'sensor.em4_e_imp': mkEnt('sensor.em4_e_imp', httpDevId, 'sinerail', 'sinerail_em4_47c4_e_imp'),
  'sensor.em4_e_exp': mkEnt('sensor.em4_e_exp', httpDevId, 'sinerail', 'sinerail_em4_47c4_e_exp'),
  'sensor.em4_c_day_net': mkEnt('sensor.em4_c_day_net', httpDevId, 'sinerail', 'sinerail_em4_47c4_c_day_net'),
  'sensor.em4_c_cyc_net': mkEnt('sensor.em4_c_cyc_net', httpDevId, 'sinerail', 'sinerail_em4_47c4_c_cyc_net'),
  'sensor.em4_demand_15m': mkEnt('sensor.em4_demand_15m', httpDevId, 'sinerail', 'sinerail_em4_47c4_demand_15m'),
  'binary_sensor.em4_outage': mkEnt('binary_sensor.em4_outage', httpDevId, 'sinerail', 'sinerail_em4_47c4_alm_outage'),
  'event.em4_alarm': mkEnt('event.em4_alarm', httpDevId, 'sinerail', 'sinerail_em4_47c4_alarm_event'),
  'sensor.em4_mqtt_p_tot': mkEnt('sensor.em4_mqtt_p_tot', mqttDevId, 'mqtt', 'sinerail_em4_47c4_p_tot'),
  'update.sinerail_update': mkEnt('update.sinerail_update', mktDevId, 'marketplace', 'sinerail_update'),
};

const mkState = (entity_id, state, attributes = {}) => ({
  entity_id,
  state: String(state),
  attributes,
  last_changed: nowIso,
  last_updated: nowIso,
});

const states = {
  'sensor.em4_total_active_power': mkState('sensor.em4_total_active_power', '1234.5', { friendly_name: 'Total Active Power', unit_of_measurement: 'W' }),
  'sensor.em4_total_reactive_power': mkState('sensor.em4_total_reactive_power', '120.0', { unit_of_measurement: 'var' }),
  'sensor.em4_total_apparent_power': mkState('sensor.em4_total_apparent_power', '1240.3', { unit_of_measurement: 'VA' }),
  'sensor.em4_system_pf': mkState('sensor.em4_system_pf', '0.995'),
  'sensor.em4_freq': mkState('sensor.em4_freq', '50.01', { unit_of_measurement: 'Hz' }),
  'sensor.em4_l1_v': mkState('sensor.em4_l1_v', '224.5', { friendly_name: 'SineRail EM4-PoE (sinerail-em4-47c4) A 相电压', unit_of_measurement: 'V' }),
  'sensor.em4_l2_v': mkState('sensor.em4_l2_v', '223.8', { friendly_name: 'SineRail EM4-PoE (sinerail-em4-47c4) B 相电压', unit_of_measurement: 'V' }),
  'sensor.em4_l3_v': mkState('sensor.em4_l3_v', '224.1', { friendly_name: 'SineRail EM4-PoE (sinerail-em4-47c4) C 相电压', unit_of_measurement: 'V' }),
  'sensor.em4_l1_i': mkState('sensor.em4_l1_i', '2.100', { unit_of_measurement: 'A' }),
  'sensor.em4_l2_i': mkState('sensor.em4_l2_i', '1.800', { unit_of_measurement: 'A' }),
  'sensor.em4_l3_i': mkState('sensor.em4_l3_i', '1.600', { unit_of_measurement: 'A' }),
  'sensor.em4_n_i': mkState('sensor.em4_n_i', '0.250', { unit_of_measurement: 'A' }),
  'sensor.em4_l1_p': mkState('sensor.em4_l1_p', '470.0', { friendly_name: 'SineRail EM4-PoE (sinerail-em4-47c4) A 相有功功率', unit_of_measurement: 'W' }),
  'sensor.em4_l2_p': mkState('sensor.em4_l2_p', '402.5', { friendly_name: 'SineRail EM4-PoE (sinerail-em4-47c4) B 相有功功率', unit_of_measurement: 'W' }),
  'sensor.em4_l3_p': mkState('sensor.em4_l3_p', '362.0', { friendly_name: 'SineRail EM4-PoE (sinerail-em4-47c4) C 相有功功率', unit_of_measurement: 'W' }),
  'sensor.em4_e_imp': mkState('sensor.em4_e_imp', '12.3456', { unit_of_measurement: 'kWh' }),
  'sensor.em4_e_exp': mkState('sensor.em4_e_exp', '0.5000', { unit_of_measurement: 'kWh' }),
  'sensor.em4_c_day_net': mkState('sensor.em4_c_day_net', '1.23', { unit_of_measurement: 'USD' }),
  'sensor.em4_c_cyc_net': mkState('sensor.em4_c_cyc_net', '45.67', { unit_of_measurement: 'USD' }),
  'sensor.em4_demand_15m': mkState('sensor.em4_demand_15m', '1.150', { unit_of_measurement: 'kW' }),
  'binary_sensor.em4_outage': mkState('binary_sensor.em4_outage', 'off'),
  'event.em4_alarm': mkState('event.em4_alarm', nowIso, { event_type: 'grid_restore', severity: 'INFO', channel: -1, value: 224.5, message: 'OK' }),
  'sensor.em4_mqtt_p_tot': mkState('sensor.em4_mqtt_p_tot', '1234.0', { unit_of_measurement: 'W' }),
  'update.sinerail_update': mkState('update.sinerail_update', 'off', { installed_version: '1.0.2', latest_version: '1.0.2' }),
};

const hass = {
  language: 'en',
  themes: { darkMode: false },
  devices,
  entities,
  states,
  callApi: async () => [],
  callWS: async () => [],
  callService: async () => {},
};

const viewModes = ['tabs', 'combined', 'telemetry_only', 'energy_only', 'alerts_only', 'compact'];
const themes = ['light', 'dark'];
const langs = ['en', 'zh-CN'];

for (const vmMode of viewModes) {
  for (const theme of themes) {
    for (const language of langs) {
      const card = new CardCls();
      card.setConfig({ device_id: httpDevId, view_mode: vmMode, theme, language });
      card.hass = { ...hass, language, themes: { darkMode: theme === 'dark' } };
      if (vmMode === 'tabs') {
        card._switchView('eng');
        card._switchView('alm');
        card._switchView('tele');
        card._setScopeMode('ph');
      }
      if (language === 'zh-CN') {
        assert.strictEqual(card.shadowRoot.getElementById('cc-lbl-0').textContent, 'CH0 · A 相');
      }
    }
  }
}

const editor = new EditorCls();
editor.setConfig({ device_id: httpDevId });
editor.hass = hass;
const edHtml = editor.shadowRoot.innerHTML;
assert.ok(edHtml.includes('[Local HTTP · FW 1.0.0-m7]'), 'Editor missing Local HTTP source tag');
assert.ok(edHtml.includes('[MQTT · FW 1.0.0-m7]'), 'Editor missing MQTT source tag');
assert.ok(!edHtml.includes('dev_marketplace_service'), 'Editor leaked Marketplace virtual device');
"""
    proc = subprocess.run(
        [node, "-e", script, str(card)],
        capture_output=True,
        text=True,
        check=False,
    )
    assert proc.returncode == 0, f"Card runtime render failed:\nSTDOUT:\n{proc.stdout}\nSTDERR:\n{proc.stderr}"
