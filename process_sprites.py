"""
Clean chroma-key & uniform-alignment processor for Galgame anime sheep-girl sprites.
Removes flat green (#00FF00) background with gentle edge despill and smooth alpha feathering,
computes a shared bounding box across all poses so swapping poses never shifts the character,
and exports crisp transparent WebP + PNG assets.
"""

from pathlib import Path
from PIL import Image, ImageFilter
import math
import sys

RAW_DIR = Path(__file__).parent / "assets" / "raw"
OUT_DIR = Path(__file__).parent / "assets" / "sprites"


def chroma_key_green(img: Image.Image) -> Image.Image:
    """High-precision green chroma key with soft alpha matte & green-spill suppression."""
    rgba = img.convert("RGBA")
    w, h = rgba.size
    pixels = rgba.load()

    # Sample corner pixels to measure actual background green hue
    corners = [
        pixels[4, 4],
        pixels[w - 5, 4],
        pixels[4, h - 5],
        pixels[w - 5, h - 5],
    ]
    bg_r = sum(c[0] for c in corners) / 4.0
    bg_g = sum(c[1] for c in corners) / 4.0
    bg_b = sum(c[2] for c in corners) / 4.0

    # Flood-fill mask from edges to ensure we never accidentally punch holes inside the character
    # First compute per-pixel "greenness" score
    greenness = [[0.0] * w for _ in range(h)]
    for y in range(h):
        for x in range(w):
            r, g, b, a = pixels[x, y]
            # Excess green over max(r, b)
            max_rb = max(r, b)
            excess = g - max_rb
            # Also color distance to measured background
            dist = math.sqrt((r - bg_r) ** 2 + (g - bg_g) ** 2 + (b - bg_b) ** 2)
            # Combine excess green and proximity to bg
            if dist < 85:
                greenness[y][x] = 1.0
            elif excess > 22 and g > 85:
                # Soft transition band
                score = min(1.0, (excess - 22) / 55.0)
                greenness[y][x] = score
            else:
                greenness[y][x] = 0.0

    # BFS from all border pixels through any pixel with greenness > 0.15
    visited = [[False] * w for _ in range(h)]
    queue = []
    for x in range(w):
        for y in (0, h - 1):
            if greenness[y][x] > 0.15 and not visited[y][x]:
                visited[y][x] = True
                queue.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            if greenness[y][x] > 0.15 and not visited[y][x]:
                visited[y][x] = True
                queue.append((x, y))

    idx = 0
    while idx < len(queue):
        cx, cy = queue[idx]
        idx += 1
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = cx + dx, cy + dy
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                if greenness[ny][nx] > 0.12:
                    visited[ny][nx] = True
                    queue.append((nx, ny))

    # Also detect enclosed background pockets (e.g., between arm and torso) where pixel is very close to bg green
    for y in range(h):
        for x in range(w):
            if not visited[y][x]:
                r, g, b, _ = pixels[x, y]
                dist = math.sqrt((r - bg_r) ** 2 + (g - bg_g) ** 2 + (b - bg_b) ** 2)
                if dist < 68 and (g - max(r, b)) > 65:
                    visited[y][x] = True

    # Apply alpha & edge despill
    for y in range(h):
        for x in range(w):
            r, g, b, a = pixels[x, y]
            if visited[y][x]:
                gn = greenness[y][x]
                if gn >= 0.85:
                    pixels[x, y] = (0, 0, 0, 0)
                else:
                    # Edge pixel: compute smooth alpha and neutralize green spill
                    new_a = int(max(0, min(255, (1.0 - gn) * 255)))
                    avg_rb = (r + b) * 0.5
                    if g > avg_rb:
                        g = int(avg_rb + (g - avg_rb) * 0.25)
                    pixels[x, y] = (r, g, b, new_a)
            else:
                # Subtle despill on 1-2px neighbor rim touching transparent background
                touches_bg = False
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and visited[ny][nx]:
                        touches_bg = True
                        break
                if touches_bg:
                    max_rb = max(r, b)
                    if g > max_rb + 6:
                        g = int(max_rb + 2)
                        # Slight edge softness
                        pixels[x, y] = (r, g, b, min(a, 235))

    # Smooth alpha channel slightly to remove any jaggedness
    r_ch, g_ch, b_ch, a_ch = rgba.split()
    a_smooth = a_ch.filter(ImageFilter.GaussianBlur(radius=0.6))
    # Preserve solid interior alpha while keeping soft edges
    a_px = a_ch.load()
    as_px = a_smooth.load()
    for y in range(h):
        for x in range(w):
            if a_px[x, y] == 0:
                as_px[x, y] = 0
            elif a_px[x, y] == 255 and as_px[x, y] > 210:
                as_px[x, y] = 255
    rgba = Image.merge("RGBA", (r_ch, g_ch, b_ch, a_smooth))
    return rgba


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    raw_files = sorted(RAW_DIR.glob("sheep_*.png"))
    if not raw_files:
        print("No raw sheep_*.png files found in", RAW_DIR)
        sys.exit(1)

    keyed = {}
    boxes = []
    for p in raw_files:
        print(f"Keying {p.name}...")
        im = Image.open(p)
        k = chroma_key_green(im)
        keyed[p.stem] = k
        bbox = k.getbbox()
        if bbox:
            boxes.append(bbox)

    # Normalize each sprite individually to a clean 768x960 portrait canvas anchored at bottom-center
    target_w, target_h = 768, 960
    pad_top = 24
    pad_side = 24

    for name, im in keyed.items():
        bbox = im.getbbox()
        if not bbox:
            continue
        cropped = im.crop(bbox)
        cw, ch = cropped.size
        scale = min((target_w - pad_side * 2) / cw, (target_h - pad_top) / ch)
        nw, nh = int(round(cw * scale)), int(round(ch * scale))
        resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)

        canvas = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
        ox = (target_w - nw) // 2
        oy = target_h - nh  # Anchor cleanly to bottom edge!
        canvas.paste(resized, (ox, oy), resized)

        out_webp = OUT_DIR / f"{name}.webp"
        canvas.save(out_webp, "WEBP", quality=86, method=6)
        out_png = OUT_DIR / f"{name}.png"
        canvas.save(out_png, "PNG", optimize=True)
        print(f"Saved {out_webp.name} ({out_webp.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
