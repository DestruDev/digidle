#!/usr/bin/env python3
"""
silhouette.py — Generate a silhouette from a PNG image

Usage:
    python silhouette.py input.png
    python silhouette.py input.png --color black
    python silhouette.py input.png --color "#FF5733"
    python silhouette.py input.png --color white --bg black
    python silhouette.py input.png --output my_silhouette.png
    python silhouette.py *.png --color "#3A86FF"   (batch mode)

Requirements:
    pip install Pillow
"""

import argparse
import sys
from pathlib import Path


def hex_to_rgb(hex_color: str) -> tuple[int, int, int]:
    hex_color = hex_color.lstrip("#")
    if len(hex_color) == 3:
        hex_color = "".join(c * 2 for c in hex_color)
    return tuple(int(hex_color[i:i+2], 16) for i in (0, 2, 4))


def parse_color(color: str) -> tuple[int, int, int]:
    named = {
        "black": (0, 0, 0),
        "white": (255, 255, 255),
        "red": (255, 0, 0),
        "green": (0, 255, 0),
        "blue": (0, 0, 255),
    }
    lower = color.lower()
    if lower in named:
        return named[lower]
    if color.startswith("#"):
        return hex_to_rgb(color)
    raise ValueError(f"Unrecognised color '{color}'. Use a name (black, white) or hex (#FF0000).")


def make_silhouette(
    input_path: Path,
    output_path: Path,
    sil_color: tuple[int, int, int],
    bg_color: tuple[int, int, int] | None,
    threshold: int,
) -> None:
    from PIL import Image

    img = Image.open(input_path).convert("RGBA")
    pixels = img.load()
    width, height = img.size

    if bg_color is not None:
        result = Image.new("RGBA", (width, height), (*bg_color, 255))
    else:
        result = Image.new("RGBA", (width, height), (0, 0, 0, 0))

    res_pixels = result.load()

    for y in range(height):
        for x in range(width):
            r, g, b, a = pixels[x, y]
            if a > threshold:
                res_pixels[x, y] = (*sil_color, 255)
            # else leave as background (transparent or bg_color)

    # Save as PNG to preserve transparency
    result.save(output_path, "PNG")
    print(f"  OK {input_path.name} -> {output_path.name}")


def main():
    parser = argparse.ArgumentParser(
        description="Generate a silhouette from a PNG image.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__,
    )
    parser.add_argument("inputs", nargs="+", help="Input PNG file(s)")
    parser.add_argument(
        "--color", "-c", default="black",
        help="Silhouette color: name (black, white) or hex (#FF5733). Default: black"
    )
    parser.add_argument(
        "--bg", "-b", default=None,
        help="Background color: name or hex. Omit for transparent background."
    )
    parser.add_argument(
        "--threshold", "-t", type=int, default=10,
        help="Alpha threshold 0-255. Pixels with alpha above this become the silhouette. Default: 10"
    )
    parser.add_argument(
        "--output", "-o", default=None,
        help="Output filename (single-file mode only). Default: <input>_silhouette.png"
    )
    parser.add_argument(
        "--suffix", "-s", default="_silhouette",
        help="Suffix appended to output filenames in batch mode. Default: _silhouette"
    )

    args = parser.parse_args()

    try:
        from PIL import Image  # noqa: F401
    except ImportError:
        print("Error: Pillow is not installed. Run:  pip install Pillow")
        sys.exit(1)

    try:
        sil_color = parse_color(args.color)
    except ValueError as e:
        print(f"Error: {e}")
        sys.exit(1)

    bg_color = None
    if args.bg:
        try:
            bg_color = parse_color(args.bg)
        except ValueError as e:
            print(f"Error: {e}")
            sys.exit(1)

    inputs = [Path(p) for p in args.inputs]

    # Validate
    for p in inputs:
        if not p.exists():
            print(f"Error: file not found: {p}")
            sys.exit(1)

    if args.output and len(inputs) > 1:
        print("Error: --output can only be used with a single input file.")
        sys.exit(1)

    print(f"Silhouette color : {args.color}  {sil_color}")
    print(f"Background       : {'transparent' if bg_color is None else args.bg}")
    print(f"Alpha threshold  : {args.threshold}")
    print()

    for input_path in inputs:
        if args.output:
            output_path = Path(args.output)
        else:
            output_path = input_path.with_name(
                input_path.stem + args.suffix + ".png"
            )
        make_silhouette(input_path, output_path, sil_color, bg_color, args.threshold)

    print("\nDone.")


if __name__ == "__main__":
    main()
