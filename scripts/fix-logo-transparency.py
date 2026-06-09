"""Remove baked-in checkerboard from AI-generated logo PNG."""

from __future__ import annotations

from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image

LOGO_PATH = Path(__file__).resolve().parents[1] / "public/images/other/digiguessr logo.png"


def is_background_pixel(r: int, g: int, b: int) -> bool:
    lum = (r + g + b) / 3
    sat = max(r, g, b) - min(r, g, b)
    return lum > 238 and sat < 14


def is_foreground_pixel(r: int, g: int, b: int) -> bool:
    if g > 110 and b > 110 and r < 200 and (g + b) / 2 > r + 15:
        return True
    if r > 140 and g > 90 and b < 130 and r >= g:
        return True
    if max(r, g, b) < 90:
        return True
    return False


def dilate(mask: np.ndarray, radius: int) -> np.ndarray:
    h, w = mask.shape
    out = mask.copy()
    for _ in range(radius):
        padded = np.pad(out, 1, mode="constant", constant_values=False)
        expanded = np.zeros_like(out)
        for y in range(h):
            for x in range(w):
                expanded[y, x] = padded[y : y + 3, x : x + 3].any()
        out = expanded
    return out


def flood_fill_from_edges(mask: np.ndarray) -> np.ndarray:
    h, w = mask.shape
    remove = np.zeros((h, w), dtype=bool)
    queue: deque[tuple[int, int]] = deque()

    for x in range(w):
        for y in (0, h - 1):
            if mask[y, x]:
                remove[y, x] = True
                queue.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if mask[y, x] and not remove[y, x]:
                remove[y, x] = True
                queue.append((y, x))

    while queue:
        y, x = queue.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not remove[ny, nx]:
                remove[ny, nx] = True
                queue.append((ny, nx))

    return remove


def main() -> None:
    img = Image.open(LOGO_PATH).convert("RGBA")
    rgba = np.array(img)
    rgb = rgba[..., :3]
    h, w = rgb.shape[:2]

    bg_mask = np.zeros((h, w), dtype=bool)
    fg_mask = np.zeros((h, w), dtype=bool)
    for y in range(h):
        for x in range(w):
            r, g, b = map(int, rgb[y, x])
            bg_mask[y, x] = is_background_pixel(r, g, b)
            fg_mask[y, x] = is_foreground_pixel(r, g, b)

    protected = dilate(fg_mask, radius=4)
    remove = flood_fill_from_edges(bg_mask)
    remove |= bg_mask & ~protected

    rgba[remove, 3] = 0

    out = Image.fromarray(rgba, mode="RGBA")
    out.save(LOGO_PATH, format="PNG", optimize=True)
    print(f"Saved transparent logo to {LOGO_PATH}")
    print(f"Removed {int(remove.sum())} pixels")


if __name__ == "__main__":
    main()
