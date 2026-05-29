#!/usr/bin/env python3
"""Generate a solid-color silhouette from a Digimon PNG (near-black backdrop)."""

from __future__ import annotations

import argparse
import sys
from collections import deque
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
DIGIMON_DIR = ROOT / "public" / "images" / "digimon"
OUTPUT_DIR = ROOT / "public" / "images" / "digimonsilhouettes"

FILL_RGBA = (0, 0, 0, 255)
FOREGROUND_LUMINANCE_MIN = 28
BACKDROP_LUMINANCE_MAX = 8


def seed_mask(img: Image.Image, *, lum_min: int) -> list[list[bool]]:
    """Opaque character pixels; excludes black backdrop and alpha-0 bleed."""
    pixels = img.load()
    width, height = img.size
    return [
        [
            pixels[x, y][3] >= 16 and max(pixels[x, y][:3]) > lum_min
            for x in range(width)
        ]
        for y in range(height)
    ]


def dilate_mask(mask: list[list[bool]], *, size: int = 5, passes: int = 4) -> list[list[bool]]:
    """Expand mask to swallow RGB-only edge fringes (alpha 0, colored)."""
    height = len(mask)
    width = len(mask[0])
    img = Image.new("L", (width, height))
    px = img.load()
    for y in range(height):
        for x in range(width):
            px[x, y] = 255 if mask[y][x] else 0
    filt = ImageFilter.MaxFilter(size)
    for _ in range(passes):
        img = img.filter(filt)
    data = img.load()
    return [[data[x, y] > 127 for x in range(width)] for y in range(height)]


def close_mask_gaps(mask: list[list[bool]], *, passes: int = 2) -> list[list[bool]]:
    height = len(mask)
    width = len(mask[0])
    img = Image.new("L", (width, height))
    px = img.load()
    for y in range(height):
        for x in range(width):
            px[x, y] = 255 if mask[y][x] else 0
    for _ in range(passes):
        img = img.filter(ImageFilter.MaxFilter(3))
        img = img.filter(ImageFilter.MinFilter(3))
    data = img.load()
    return [[data[x, y] > 127 for x in range(width)] for y in range(height)]


def subtract_side_backdrop(img: Image.Image, mask: list[list[bool]]) -> list[list[bool]]:
    """
    Remove pixels reachable from the top/left/right edges through near-black
    backdrop. Skips bottom-edge seeds so corner color bleed stays out.
    """
    pixels = img.load()
    width, height = img.size

    def is_backdrop(x: int, y: int) -> bool:
        return max(pixels[x, y][:3]) <= BACKDROP_LUMINANCE_MAX

    exterior = [[False] * width for _ in range(height)]
    queue: deque[tuple[int, int]] = deque()

    def try_seed(x: int, y: int) -> None:
        if exterior[y][x] or not is_backdrop(x, y):
            return
        exterior[y][x] = True
        queue.append((x, y))

    for x in range(width):
        try_seed(x, 0)
    for y in range(height):
        try_seed(0, y)
        try_seed(width - 1, y)

    while queue:
        x, y = queue.popleft()
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if nx < 0 or ny < 0 or nx >= width or ny >= height:
                continue
            if exterior[ny][nx] or not is_backdrop(nx, ny):
                continue
            exterior[ny][nx] = True
            queue.append((nx, ny))

    return [[mask[y][x] and not exterior[y][x] for x in range(width)] for y in range(height)]


def keep_largest_component(mask: list[list[bool]]) -> list[list[bool]]:
    """Drop stray backdrop bleed blobs not attached to the character."""
    height = len(mask)
    width = len(mask[0])
    labels = [[0] * width for _ in range(height)]
    best_label = 0
    best_size = 0
    label = 0

    for y in range(height):
        for x in range(width):
            if not mask[y][x] or labels[y][x]:
                continue
            label += 1
            size = 0
            queue: deque[tuple[int, int]] = deque([(x, y)])
            labels[y][x] = label
            while queue:
                cx, cy = queue.popleft()
                size += 1
                for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
                    if nx < 0 or ny < 0 or nx >= width or ny >= height:
                        continue
                    if not mask[ny][nx] or labels[ny][nx]:
                        continue
                    labels[ny][nx] = label
                    queue.append((nx, ny))
            if size > best_size:
                best_size = size
                best_label = label

    return [[mask[y][x] and labels[y][x] == best_label for x in range(width)] for y in range(height)]


def fill_holes(mask: list[list[bool]]) -> list[list[bool]]:
    height = len(mask)
    width = len(mask[0])
    exterior = [[False] * width for _ in range(height)]
    queue: deque[tuple[int, int]] = deque()

    def try_seed(x: int, y: int) -> None:
        if exterior[y][x] or mask[y][x]:
            return
        exterior[y][x] = True
        queue.append((x, y))

    for x in range(width):
        try_seed(x, 0)
        try_seed(x, height - 1)
    for y in range(height):
        try_seed(0, y)
        try_seed(width - 1, y)

    while queue:
        x, y = queue.popleft()
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if nx < 0 or ny < 0 or nx >= width or ny >= height:
                continue
            if exterior[ny][nx] or mask[ny][nx]:
                continue
            exterior[ny][nx] = True
            queue.append((nx, ny))

    return [
        [mask[y][x] or (not exterior[y][x]) for x in range(width)]
        for y in range(height)
    ]


def make_silhouette(
    source: Path,
    dest: Path,
    *,
    fill: tuple[int, int, int, int] = FILL_RGBA,
    lum_min: int = FOREGROUND_LUMINANCE_MIN,
) -> None:
    img = Image.open(source).convert("RGBA")
    width, height = img.size

    mask = seed_mask(img, lum_min=lum_min)
    mask = dilate_mask(mask, size=5, passes=2)
    mask = close_mask_gaps(mask, passes=2)
    mask = subtract_side_backdrop(img, mask)
    mask = keep_largest_component(mask)
    mask = fill_holes(mask)

    out = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    out_pixels = out.load()
    fr, fg, fb, fa = fill

    for y in range(height):
        for x in range(width):
            if mask[y][x]:
                out_pixels[x, y] = (fr, fg, fb, fa)

    dest.parent.mkdir(parents=True, exist_ok=True)
    out.save(dest, "PNG")
    print(f"Wrote {dest.relative_to(ROOT)} ({width}x{height})")


def main() -> int:
    parser = argparse.ArgumentParser(description="Create Digimon silhouette PNGs")
    parser.add_argument(
        "name",
        nargs="?",
        default="agumon",
        help="Digimon slug (filename without .png), default: agumon",
    )
    args = parser.parse_args()
    slug = args.name.lower().replace(" ", "-")

    source = DIGIMON_DIR / f"{slug}.png"
    if not source.is_file():
        print(f"Missing source image: {source}", file=sys.stderr)
        return 1

    dest = OUTPUT_DIR / f"{slug}.png"
    make_silhouette(source, dest)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
