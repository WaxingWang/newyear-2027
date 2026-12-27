"""
Bundles the 2026 -> 2027 New Year Experience into a zero-dependency single HTML file
that opens cleanly on file://, local HTTP, WeChat, QQ, EdgeOne Pages, and Netlify Drop.
Supports building either:
  - preview-standalone.html (with Preview Control Dock enabled, starting on 2027)
  - dist/index.html         (final locked production version, Preview Dock stripped)
"""

from pathlib import Path
import base64
import re
import sys

ROOT = Path(__file__).parent
SPRITES_DIR = ROOT / "assets" / "sprites"


def data_uri_webp(name: str) -> str:
    p = SPRITES_DIR / f"{name}.webp"
    if not p.exists():
        return ""
    b64 = base64.b64encode(p.read_bytes()).decode("ascii")
    return f"data:image/webp;base64,{b64}"


def build(preview: bool, out_path: Path):
    html = (ROOT / "preview.html").read_text(encoding="utf-8")
    css = (ROOT / "styles.css").read_text(encoding="utf-8")
    audio_js = (ROOT / "audio.js").read_text(encoding="utf-8")
    canvas_js = (ROOT / "canvas-engine.js").read_text(encoding="utf-8")
    app_js = (ROOT / "app.js").read_text(encoding="utf-8")

    # Strip ES module export/import syntax to combine cleanly in a single classic <script> IIFE
    audio_clean = re.sub(r"^\s*export\s+", "", audio_js, flags=re.MULTILINE)
    canvas_clean = re.sub(r"^\s*export\s+", "", canvas_js, flags=re.MULTILINE)
    app_clean = re.sub(r"^\s*import\s+.*?;\s*$", "", app_js, flags=re.MULTILINE)

    combined_js = (
        "(function(){\n'use strict';\n"
        f"window.__PREVIEW_MODE__ = {'true' if preview else 'false'};\n"
        + audio_clean + "\n"
        + canvas_clean + "\n"
        + app_clean + "\n"
        "})();\n"
    )

    # Inline stylesheet
    html = html.replace(
        '<link rel="stylesheet" href="./styles.css" />',
        f"<style>\n{css}\n</style>",
    )

    # Inline sprite data URIs (fallback gracefully to sheep_default if any optional sprite is missing)
    default_uri = data_uri_webp("sheep_default")
    wink_uri = data_uri_webp("sheep_wink") or default_uri
    shy_uri = data_uri_webp("sheep_shy") or default_uri

    html = html.replace("./assets/sprites/sheep_default.webp", default_uri)
    html = html.replace("./assets/sprites/sheep_wink.webp", wink_uri)
    html = html.replace("./assets/sprites/sheep_shy.webp", shy_uri)

    # Add crisp inline sheep favicon
    favicon_tag = (
        '<link rel="icon" href="data:image/svg+xml,'
        '%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 64 64%27%3E'
        '%3Ccircle cx=%2732%27 cy=%2734%27 r=%2724%27 fill=%27%23fff7ec%27 stroke=%27%237a4458%27 stroke-width=%274%27/%3E'
        '%3Ccircle cx=%2724%27 cy=%2733%27 r=%273.5%27 fill=%27%237a4458%27/%3E'
        '%3Ccircle cx=%2740%27 cy=%2733%27 r=%273.5%27 fill=%27%237a4458%27/%3E'
        '%3Cpath d=%27M27 42 Q32 47 37 42%27 fill=%27none%27 stroke=%27%23c94b6d%27 stroke-width=%273.5%27 stroke-linecap=%27round%27/%3E'
        '%3C/svg%3E" />\n'
    )
    html = html.replace("<title>", favicon_tag + "  <title>", 1)

    # Strip preview dock & guarantee zero 1-frame 2027 spoiler flash in production locked build
    if not preview:
        html = html.replace(
            "<title>地球Online · 2026 → 2027 跨年限定（预览版）</title>",
            "<title>地球Online · 2026 → 2027 跨年限定副本</title>",
        )
        html = html.replace('data-phase="2027" data-preview-dock="true"', 'data-phase="2026" data-preview-dock="false"')
        html = html.replace(
            '<span id="server-pill-text">EARTH ONLINE // v2027.01.01</span>',
            '<span id="server-pill-text">EARTH ONLINE // v2026.12.31</span>',
        )
        html = html.replace(
            '<section class="phase-layer phase-2026" id="phase-2026" aria-label="2026 地球Online 跨年倒计时" hidden>',
            '<section class="phase-layer phase-2026" id="phase-2026" aria-label="2026 地球Online 跨年倒计时">',
        )
        html = html.replace(
            '<section class="phase-layer phase-2027" id="phase-2027" aria-label="2027 羊年新海诚二次元祝福界面">',
            '<section class="phase-layer phase-2027" id="phase-2027" aria-label="2027 羊年新海诚二次元祝福界面" hidden>',
        )
        html = re.sub(
            r"<!-- Preview Control Dock[\s\S]*?</nav>",
            "",
            html,
        )

    # Replace module script tags with combined inline script
    html = re.sub(
        r"<script>\s*window\.__PREVIEW_MODE__\s*=\s*true;\s*</script>\s*<script type=\"module\" src=\"\./app\.js\"></script>",
        lambda _: f"<script>\n{combined_js}</script>",
        html,
    )

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(html, encoding="utf-8")
    size_kb = out_path.stat().st_size / 1024
    print(f"Built {out_path} ({size_kb:.1f} KB, preview={preview})")


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "preview"
    if mode == "preview":
        build(True, ROOT / "preview-standalone.html")
    elif mode == "prod":
        build(False, ROOT / "dist" / "index.html")
    elif mode == "both":
        build(True, ROOT / "preview-standalone.html")
        build(False, ROOT / "dist" / "index.html")
    else:
        print("Usage: python build_singlefile.py [preview|prod|both]")
        sys.exit(1)
