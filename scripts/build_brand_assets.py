#!/usr/bin/env python3
"""Rasterize official SineRail SVG brand assets into Home Assistant brand/ PNGs.

Outputs all 8 required transparent RGBA PNGs under custom_components/sinerail/brand/:
  - icon.png (256x256), icon@2x.png (512x512)
  - dark_icon.png (256x256), dark_icon@2x.png (512x512)
  - logo.png (1024x256), logo@2x.png (2048x512)
  - dark_logo.png (1024x256), dark_logo@2x.png (2048x512)
"""

from __future__ import annotations

from io import BytesIO
from pathlib import Path
import sys

from PIL import Image
import resvg_py

ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = ROOT / "assets"
BRAND_DIR = ROOT / "custom_components" / "sinerail" / "brand"

TARGETS: list[tuple[str, str, int, int]] = [
    ("sinerail-icon-light.svg", "icon.png", 256, 256),
    ("sinerail-icon-light.svg", "icon@2x.png", 512, 512),
    ("sinerail-icon-dark.svg", "dark_icon.png", 256, 256),
    ("sinerail-icon-dark.svg", "dark_icon@2x.png", 512, 512),
    ("sinerail-logo-light.svg", "logo.png", 1024, 256),
    ("sinerail-logo-light.svg", "logo@2x.png", 2048, 512),
    ("sinerail-logo-dark.svg", "dark_logo.png", 1024, 256),
    ("sinerail-logo-dark.svg", "dark_logo@2x.png", 2048, 512),
]


def render_svg_to_png(svg_path: Path, out_path: Path, width: int, height: int) -> None:
    svg_text = svg_path.read_text(encoding="utf-8")
    png_bytes = resvg_py.svg_to_bytes(
        svg_string=svg_text,
        width=width,
        height=height,
        skip_system_fonts=False,
        font_family="Helvetica Neue",
        sans_serif_family="Helvetica Neue",
    )
    img = Image.open(BytesIO(png_bytes)).convert("RGBA")
    if img.size != (width, height):
        raise RuntimeError(f"{out_path.name}: expected {(width, height)}, got {img.size}")

    corners = [
        img.getpixel((0, 0))[3],
        img.getpixel((width - 1, 0))[3],
        img.getpixel((0, height - 1))[3],
        img.getpixel((width - 1, height - 1))[3],
    ]
    if any(a != 0 for a in corners):
        raise RuntimeError(f"{out_path.name}: corners are not transparent: {corners}")

    bbox = img.getbbox()
    if bbox is None:
        raise RuntimeError(f"{out_path.name}: rendered image is completely empty!")

    img.save(out_path, format="PNG", optimize=True)
    print(f"[OK] {out_path.name:16s} {width:4d}x{height:<4d} RGBA bbox={bbox} ({out_path.stat().st_size} B)")


def main() -> int:
    BRAND_DIR.mkdir(parents=True, exist_ok=True)
    for src_name, out_name, w, h in TARGETS:
        src = ASSETS_DIR / src_name
        if not src.exists():
            print(f"[ERROR] Missing SVG asset: {src}", file=sys.stderr)
            return 1
        render_svg_to_png(src, BRAND_DIR / out_name, w, h)
    print(f"[DONE] Generated {len(TARGETS)} brand PNG assets in {BRAND_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
