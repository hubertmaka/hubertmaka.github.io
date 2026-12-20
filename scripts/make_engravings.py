"""Draw the engraved pictures of the site from the projects' own data.

Usage: python make_engravings.py <speech-enhancement repo> <site folder>
Every picture is a 1-bit mask: the ink is opaque, the rest is transparent, and the site picks the colours.
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.io import wavfile
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.signal import stft

repo, site = Path(sys.argv[1]), Path(sys.argv[2])
OUT = site / "public" / "art"
N = 760
y, x = (np.mgrid[0:N, 0:N] + 0.5) / N * 2 - 1
smooth = lambda a, b, v: np.clip((v - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((v - a) / (b - a), 0, 1))
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32

def save(name, ink):
    rgba = np.zeros((*ink.shape, 4), np.uint8); rgba[..., 3] = ink * 255
    Image.fromarray(rgba).save(OUT / f"{name}.webp", lossless=True, method=6)
    print(name, (OUT / f"{name}.webp").stat().st_size // 1024, "KB")

def engrave(light, phase, period=9.0):
    """Lines that swell with brightness, as a burin cuts them. phase is a distance field in pixels."""
    wave = np.abs((phase / period) % 1 - 0.5) * 2
    grain = np.tile(BAYER, (light.shape[0] // 4 + 1, light.shape[1] // 4 + 1))[: light.shape[0], : light.shape[1]]
    return (np.clip(light, 0, 1) > wave * 0.9 + (grain - 0.5) * 0.16 + 0.04)

def recording(clip, kind):
    rate, sound = wavfile.read(repo / "examples" / "test" / clip / f"{kind}.wav")
    _, _, z = stft(sound.astype(float), rate, nperseg=512, noverlap=384)
    level = 20 * np.log10(np.abs(z[:160]) + 1e-9)
    return np.clip((level - np.percentile(level, 99.7) + 52) / 52, 0, 1)

def sunburst():
    """The opening recording wrapped around a centre: noisy rays on the left, cleaned rays on the right."""
    width, height = 2200, 1300
    py, px = np.mgrid[0:height, 0:width].astype(float); px -= width / 2; py -= height * 0.47
    radius, angle = np.hypot(px, py), np.arctan2(px, -py)  # 0 points up, right is positive
    rays = 300
    ray = (angle / (2 * np.pi) % 1) * rays
    middle = np.abs(ray % 1 - 0.5) * 2
    ink = np.zeros_like(radius, bool)
    for kind, side in (("noisy", px < 0), ("enhanced", px >= 0)):
        sound = gaussian_filter(recording("01_00313_12.2dB", kind), (0.8, 1.2))
        turn = np.abs(angle) / np.pi * (sound.shape[1] - 1)
        band = np.clip((radius - 250) / 1000, 0, 1) ** 0.85 * (sound.shape[0] - 1)
        light = map_coordinates(sound, [band, turn], order=1)
        thick = np.clip(light * 1.25 - 0.12, 0, 1) * np.clip(1.15 - radius / 1500, 0.25, 1)
        grain = np.tile(BAYER, (height // 4 + 1, width // 4 + 1))[:height, :width]
        ink |= side & (radius > 250) & (thick > middle * 0.95 + (grain - 0.5) * 0.12)
    save("sunburst", ink)

def capsule(ax, ay, bx, by, ra, rb):
    """Distance to a tapered finger, and how round it is at each point."""
    dx, dy = bx - ax, by - ay
    t = np.clip(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1)
    r = ra + (rb - ra) * t
    ox, oy = x - ax - t * dx, y - ay - t * dy
    return np.hypot(ox, oy) / r, ox / r, oy / r

def shade(nx, ny, inside, lx=-0.55, ly=-0.6, lz=0.6):
    nz = np.sqrt(np.clip(1 - nx ** 2 - ny ** 2, 0, 1))
    return np.where(inside, np.clip(nx * lx + ny * ly + nz * lz, 0, 1) ** 0.9 * 0.95 + 0.08, 0)

def voice():
    """Cleaned speech as a mountain range: time goes right, pitch goes back."""
    sound = gaussian_filter(recording("11_00440_8.1dB", "enhanced"), (2.2, 5))
    sound = sound[:, int(sound.shape[1] * 0.14) : int(sound.shape[1] * 0.46)]
    ink, rows, down = np.zeros((N, N), bool), 27, np.arange(N)[:, None]
    for k in range(rows):  # back to front, each ridge hides what is behind it
        near = k / (rows - 1)
        line = sound[int((1 - near) ** 1.4 * 80) + 3]
        line = np.interp(np.linspace(0, len(line) - 1, N), np.arange(len(line)), line)
        line = gaussian_filter(line, 5) ** 1.5
        base = N * (0.4 + 0.56 * near ** 1.15)
        top = base - line * N * (0.17 + 0.16 * near)
        ink[(down > top) & (down < base + N * 0.06)] = False
        ink |= (down > top - 1) & (down < top + 1.6 + 2.6 * near)
    sun = np.hypot(x - 0.36, y + 0.5)
    sky = (sun > 0.3) & engrave(np.clip(0.5 - (sun - 0.3) * 0.55, 0, 1), np.arctan2(y + 0.5, x - 0.36) / (2 * np.pi) * 90 * 9)
    horizon = (y < -0.22)
    save("speech-enhancement", ink | (((sun < 0.24) & engrave(1.1 - sun * 2, (y + 1) * N / 2, 8) | sky) & horizon & ~gaussian_filter(ink.astype(float), 3).astype(bool)))

def lemon():
    radius, angle = np.hypot(x, y) / 0.86, np.arctan2(y, x)
    parts = 10; wedge = (angle / (2 * np.pi) * parts + 0.22) % 1
    edge = np.minimum(wedge, 1 - wedge) * 2 * np.pi / parts * radius
    flesh = (radius < 0.83 - 0.2 * np.exp(-edge / 0.05)) & (edge > 0.026) & (radius > 0.09)
    rng = np.random.default_rng(4)
    pulp = gaussian_filter(rng.random((60, 900)), (4, 2.2)); pulp = (pulp - pulp.min()) / np.ptp(pulp)
    cells = map_coordinates(pulp, [np.clip(radius, 0, 1) * 59, (angle / (2 * np.pi) % 1) * 899], order=1)
    light = np.where(flesh, 0.08 + 1.5 * np.clip(cells - 0.22, 0, 1) * smooth(0.0, 0.1, edge) * (0.65 + 0.5 * radius), 0)
    light = np.where((radius >= 0.86) & (radius < 0.93), 0.75, light)
    light = np.where((radius >= 0.93) & (radius < 1.0), 0.35 + 0.35 * (np.hypot(x + 0.5, y + 0.6) < 1.0), light)
    inner = engrave(light, angle / (2 * np.pi) * 220 * 9)
    rim = engrave(light, radius * N / 2, 7)
    rays = (radius > 1.07) & engrave(np.clip(0.55 - (radius - 1.07) * 0.9, 0, 1), angle / (2 * np.pi) * 120 * 9)
    save("culinary-agent", np.where(radius < 0.85, inner, rim & (radius < 1.0)) | rays)

def lattice():
    """ML-KEM hides a secret between the points of a lattice; this one is seen in perspective."""
    light, owner = np.zeros((N, N)), np.full((N, N), np.inf)
    phase = (y + 1) * N / 2
    turn, tilt = 0.62, 0.5
    for i in range(-5, 6):
        for j in range(-5, 6):
            for k in range(-3, 4):
                px, pz = i * np.cos(turn) - j * np.sin(turn), i * np.sin(turn) + j * np.cos(turn)
                py, pz = k * np.cos(tilt) - pz * np.sin(tilt), k * np.sin(tilt) + pz * np.cos(tilt)
                depth = pz + 8.6
                if depth < 2.2: continue
                cx, cy, r = px / depth * 2.3, py / depth * 2.3, 0.5 / depth
                if abs(cx) > 1.2 or abs(cy) > 1.2: continue
                nx, ny = (x - cx) / r, (y - cy) / r
                hit = (nx ** 2 + ny ** 2 < 1) & (depth < owner)
                light = np.where(hit, shade(nx, ny, hit) * np.clip(1.75 - depth / 9, 0.25, 1.1), light)
                owner = np.where(hit, depth, owner)
    save("post-quantum", engrave(light, phase, 6))

def seal():
    """A guilloche, the pattern that protects notarial papers and banknotes."""
    ink = np.zeros((N, N), bool)
    t = np.linspace(0, 2 * np.pi, 60000)
    def draw(r, a=t):
        px, py = ((r * np.cos(a) + 1) / 2 * N).astype(int), ((r * np.sin(a) + 1) / 2 * N).astype(int)
        ok = (px >= 0) & (py >= 0) & (px < N - 1) & (py < N - 1)
        for dx in (0, 1): ink[py[ok] + dx, px[ok]] = True; ink[py[ok], px[ok] + dx] = True
    for k in range(18):
        p = k / 18 * 2 * np.pi
        draw(0.66 + 0.16 * np.sin(12 * t + p) + 0.035 * np.sin(36 * t - p))
        draw(0.36 + 0.11 * np.sin(8 * t - p))
    for k in range(10): draw(0.135 + 0.07 * np.sin(5 * t + k / 10 * 2 * np.pi))
    for r in (0.885, 0.9, 0.955): draw(np.full_like(t, r))
    radius, angle = np.hypot(x, y), np.arctan2(y, x)
    teeth = (radius > 0.9) & (radius < 0.955) & ((angle / (2 * np.pi) * 96) % 1 < 0.5)
    save("digital-notary", ink | teeth)

def hook():
    """A baited hook under water."""
    phase = (y + 1) * N / 2
    water = np.clip(0.62 - (y + 0.62) * 0.42, 0.06, 1) * (y > -0.62)
    ripple = phase + 7 * np.sin(x * 9 + y * 5) + 4 * np.sin(x * 21 - y * 8)
    ink = engrave(water * (0.62 + 0.38 * np.sin(x * 4 + y * 7)), ripple, 11) & (y > -0.6)
    light, body = np.zeros((N, N)), np.full((N, N), False)
    turn = np.linspace(0, 1, 260)
    path = [(0.1, -0.42 + 0.72 * s * 1.0) for s in np.linspace(0, 1, 120)]
    path += [(-0.2 + 0.3 * np.cos(a), 0.3 + 0.3 * np.sin(a)) for a in turn * np.pi * 1.06]
    for n, (cx, cy) in enumerate(path):
        s = n / len(path); r = 0.052 * (1 if s < 0.9 else max(0.16, (1 - s) / 0.1))
        nx, ny = (x - cx) / r, (y - cy) / r; hit = nx ** 2 + ny ** 2 < 1
        light = np.where(hit, shade(nx, ny, hit) + 0.1, light); body |= hit
    barb, *_ = capsule(-0.49, 0.2, -0.385, 0.31, 0.014, 0.045); body |= barb < 1; light = np.where(barb < 1, 0.9, light)
    ring = np.abs(np.hypot(x - 0.1, y + 0.5) - 0.075); body |= ring < 0.026; light = np.where(ring < 0.026, 0.85, light)
    cord = (np.abs(x - 0.1 - 0.05 * np.sin((y + 0.575) * 2.4)) < 0.008) & (y < -0.57)
    halo = gaussian_filter(body.astype(float), 7) > 0.06
    save("phishing", np.where(body, engrave(light, (x + y) * N / 2.9, 6), ink & ~halo) | cord)

def hand():
    light, best = np.zeros((N, N)), np.full((N, N), False)
    def add(*shape):
        nonlocal light, best
        d, nx, ny = capsule(*shape); hit = d < 1
        light = np.where(hit, shade(nx, ny, hit), light); best = best | hit
    add(0.02, 1.15, 0.0, 0.72, 0.24, 0.23)                                   # wrist
    add(-0.02, 0.6, 0.02, 0.26, 0.34, 0.33)                                  # palm
    for shape in ((-0.27, 0.2, -0.43, -0.28, 0.095, 0.085), (-0.09, 0.08, -0.15, -0.5, 0.1, 0.088), (0.11, 0.08, 0.13, -0.46, 0.1, 0.086), (0.29, 0.2, 0.4, -0.2, 0.09, 0.072)): add(*shape)
    for shape in ((-0.43, -0.26, -0.5, -0.55, 0.083, 0.066), (-0.15, -0.48, -0.17, -0.82, 0.086, 0.068), (0.13, -0.44, 0.15, -0.77, 0.084, 0.066), (0.4, -0.18, 0.46, -0.44, 0.071, 0.058)): add(*shape)
    add(-0.26, 0.62, -0.58, 0.26, 0.13, 0.1); add(-0.58, 0.27, -0.72, 0.02, 0.098, 0.074)  # thumb
    frame = (np.maximum(np.abs(x), np.abs(y)) < 0.93) & (np.maximum(np.abs(x), np.abs(y)) > 0.915) & ((np.abs(x) > 0.7) & (np.abs(y) > 0.7))
    halo = gaussian_filter(best.astype(float), 8) > 0.05
    scan = engrave(np.clip(0.34 - 0.22 * np.hypot(x, y), 0, 1), (y + 1) * N / 2, 11) & ~halo
    save("gestures", np.where(best, engrave(light, (y + 1) * N / 2 + 10 * x ** 2, 6.5), scan) | frame)

OUT.mkdir(parents=True, exist_ok=True)
for draw_picture in (sunburst, voice, lemon, lattice, seal, hook, hand): draw_picture()
