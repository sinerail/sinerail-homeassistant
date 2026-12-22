"""Repository compliance tests for HA 2026 Marketplace / HACS."""

from __future__ import annotations

import json
from pathlib import Path

from PIL import Image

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
