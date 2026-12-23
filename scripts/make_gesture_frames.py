"""Cut figure 4.7 of the engineering thesis (six frames of the webcam app) into public/gestures/*.webp.

Usage: uv run --with numpy --with pillow python scripts/make_gesture_frames.py <thesis.pdf>
Needs pdfimages (poppler).
"""
import subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image

PAGE, SIZE = 36, (2500, 1200)
# The figure row by row, as named in src/data/gesture-networks.json.
NAMES = [["zoom-in", "zoom-out", "two-fingers-up"], ["stop", "roll-forward", "other"]]
target = Path(__file__).resolve().parent.parent / "public" / "gestures"


def spans(filled):
    """Start and end of each long run of True."""
    edges = np.flatnonzero(np.diff(np.concatenate([[0], filled.astype(int), [0]])))
    return [(a, b) for a, b in zip(edges[::2], edges[1::2]) if b - a > 100]


with tempfile.TemporaryDirectory() as folder:
    subprocess.run(["pdfimages", "-png", "-f", str(PAGE), "-l", str(PAGE), sys.argv[1], f"{folder}/image"], check=True)
    pictures = [Image.open(path) for path in sorted(Path(folder).glob("*.png"))]
    figure = next(picture for picture in pictures if picture.size == SIZE and picture.mode == "RGB").copy()

filled = np.asarray(figure).min(axis=2) < 250
rows = spans(filled.mean(axis=1) > 0.5)
assert len(rows) == 2, rows
boxes = {}
for (top, bottom), names in zip(rows, NAMES):
    columns = spans(filled[top:bottom].mean(axis=0) > 0.5)
    assert len(columns) == 3, columns
    for (left, right), name in zip(columns, names):
        # Frames in one row are a few pixels apart, so each finds its own top and bottom.
        (up, down), = spans(filled[max(0, top - 10):bottom + 10, left:right].mean(axis=1) > 0.5)
        boxes[name] = (left, up + max(0, top - 10), right, down + max(0, top - 10))

# One size for all, two pixels inside the edge.
width = min(right - left for left, _, right, _ in boxes.values()) - 4
height = min(down - up for _, up, _, down in boxes.values()) - 4
target.mkdir(parents=True, exist_ok=True)
for name, (left, up, _, _) in boxes.items():
    path = target / f"{name}.webp"
    figure.crop((left + 2, up + 2, left + 2 + width, up + 2 + height)).save(path, quality=82, method=6)
    print(path.name, width, height, path.stat().st_size // 1024, "KB")
