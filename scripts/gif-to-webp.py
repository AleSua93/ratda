"""Converts animated GIFs to animated WebP, keeping transparency, frame timing
and loop behaviour.

Usage: python3 scripts/gif-to-webp.py [--quality N | --lossless] OUT_DIR GIF...

Lossy WebP at a high quality is usually indistinguishable from the GIF and
much smaller; compare before replacing artwork.
"""

import argparse
import os

from PIL import Image


def convert(gif_path: str, out_path: str, quality: int | None) -> None:
    with Image.open(gif_path) as gif:
        frames, durations = [], []
        for index in range(getattr(gif, "n_frames", 1)):
            gif.seek(index)
            # convert() applies the GIF's disposal rules, giving the full frame
            frames.append(gif.convert("RGBA"))
            durations.append(gif.info.get("duration", 100))

        # GIF: no "loop" key means play once; 0 means forever. WebP: 0 means
        # forever, N means N times.
        loop = gif.info.get("loop")
        webp_loop = 1 if loop is None else loop

    options = {"lossless": True} if quality is None else {"quality": quality}
    frames[0].save(
        out_path,
        format="WEBP",
        save_all=True,
        append_images=frames[1:],
        duration=durations,
        loop=webp_loop,
        method=6,  # slowest, smallest
        **options,
    )


def main() -> None:
    parser = argparse.ArgumentParser()
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--quality", type=int, default=90)
    group.add_argument("--lossless", action="store_true")
    parser.add_argument("out_dir")
    parser.add_argument("gifs", nargs="+")
    args = parser.parse_args()

    os.makedirs(args.out_dir, exist_ok=True)
    for gif_path in args.gifs:
        name = os.path.splitext(os.path.basename(gif_path))[0] + ".webp"
        out_path = os.path.join(args.out_dir, name)
        convert(gif_path, out_path, None if args.lossless else args.quality)
        before, after = os.path.getsize(gif_path), os.path.getsize(out_path)
        print(f"{name:32} {before // 1024:5} KB -> {after // 1024:5} KB")


if __name__ == "__main__":
    main()
