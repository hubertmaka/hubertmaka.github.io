"""Draw the line pictures of the site, from the projects' own data wherever there is some.

Usage: uv run --with numpy --with scipy python scripts/make_drawings.py <speech-enhancement repo>
Every picture is an SVG without colours of its own: lines take the text colour, class "accent" the signal colour,
and class "ground" hides what is behind it. The site sets all three, so the pictures follow the theme.
"""
import gzip, json, struct, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
from scipy.ndimage import gaussian_filter, gaussian_filter1d
from scipy.signal import stft

repo, site = Path(sys.argv[1]), Path(__file__).resolve().parent.parent
SIZE = 1200  # drawings are square, in whole units

def recording(clip, kind):
    """Loudness from 0 to 1, frequency by time."""
    rate, sound = wavfile.read(repo / "examples" / "test" / clip / f"{kind}.wav")
    _, _, z = stft(sound.astype(float), rate, nperseg=512, noverlap=384)
    level = 20 * np.log10(np.abs(z[:200]) + 1e-9)
    return np.clip((level - np.percentile(level, 99.7) + 52) / 52, 0, 1)

def thin(points, tolerance=0.8):
    """Drop points that do not change the line (Douglas-Peucker)."""
    points = np.asarray(points, float); keep = np.zeros(len(points), bool); keep[[0, -1]] = True
    stack = [(0, len(points) - 1)]
    while stack:
        a, b = stack.pop()
        if b - a < 2: continue
        start, along = points[a], points[b] - points[a]
        length, rest = np.hypot(*along), points[a + 1 : b] - start
        away = np.abs(along[0] * rest[:, 1] - along[1] * rest[:, 0]) / length if length else np.hypot(*rest.T)
        far = int(away.argmax())
        if away[far] > tolerance: keep[a + 1 + far] = True; stack += [(a, a + 1 + far), (a + 1 + far, b)]
    return points[keep]

def path(points, kind="", closed=False, tolerance=0.8):
    whole = np.round(thin(points, tolerance)).astype(int)
    steps = [f"{dx} {dy}" for dx, dy in np.diff(whole, axis=0) if dx or dy]
    data = f"M{whole[0][0]} {whole[0][1]}l{' '.join(steps)}{'z' if closed else ''}".replace(" -", "-")
    return f'<path{f" class={chr(34)}{kind}{chr(34)}" if kind else ""} d="{data}"/>'

def save(target, parts, width=SIZE, height=SIZE, extra=""):
    body = "".join(parts)
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" fill="none" stroke-linecap="round" stroke-linejoin="round"{extra}>{body}</svg>\n')
    print(target.relative_to(site), len(body) // 1024, "KB,", len(gzip.compress(body.encode())) // 1024, "KB packed")

def picture(name, parts): save(site / "src" / "art" / f"{name}.svg", parts)

def speech():
    """One recording as ridges, low voice in front: noisy up to the middle, cleaned after it."""
    noisy, clean = (recording("01_00313_12.2dB", kind) for kind in ("noisy", "enhanced"))
    frames = slice(int(noisy.shape[1] * 0.27), int(noisy.shape[1] * 0.6))
    rows, columns, middle = 24, 300, 0.47
    x = np.linspace(-20, SIZE + 20, columns)
    parts = []
    for row in range(rows):
        near = row / (rows - 1)
        band = int((1 - near) ** 1.3 * 118) + 3
        def ridge(sound, blur):
            line = sound[band : band + 3, frames].mean(0)
            line = gaussian_filter1d(np.interp(np.linspace(0, len(line) - 1, columns), np.arange(len(line)), line), blur)
            return np.clip(line - np.percentile(line, 25), -0.06, 1)  # a band that is loud all the time stays on its level
        base = 170 + 970 * near
        lift = 130 + 50 * near
        left, right = x <= SIZE * middle - 8, x >= SIZE * middle + 8
        for part, line, kind in ((left, ridge(noisy, 0.8), ""), (right, ridge(clean, 2.4), "accent")):
            top = np.column_stack([x[part], base - line[part] * lift])
            # The sides and the bottom of each ridge fall outside the picture or behind the next ridge.
            parts.append(path([(top[0][0], base + 45), *top, (top[-1][0], base + 45)], "ground"))
            parts.append(path(top, kind))
    picture("speech-enhancement", parts)

def pot():
    """A pot whose steam is the cleaned voice, because the assistant talks you through the recipe."""
    voice = gaussian_filter(recording("11_00440_8.1dB", "enhanced"), (2, 1.5))
    cx, rim, wide, deep = 600, 690, 330, 62
    turn = np.linspace(0, 2 * np.pi, 160)
    parts = []
    up = np.linspace(0, 1, 260)
    for k in range(9):
        side = (k - 4) / 4
        line = voice[4 + k * 5]
        line = gaussian_filter1d(np.interp(np.linspace(len(line) * 0.14, len(line) * 0.5, len(up)), np.arange(len(line)), line), 6)
        sway = 60 * np.sin(up * 5.6 + 0.6 + side * 0.7) * up ** 0.8
        x = cx + side * wide * 0.7 * (1 - 0.35 * np.sin(up * np.pi)) + sway + (line - line[0]) * 95 * np.clip(up * 4, 0, 1)
        reach = 600 - 130 * abs(side) ** 1.5
        parts.append(path(np.column_stack([x, rim + 14 - 20 * side ** 2 - up * reach]), "accent"))
    half = np.linspace(0, np.pi, 90)
    def level(depth, squeeze): return np.column_stack([cx + wide * squeeze * np.cos(half), rim + depth + deep * squeeze * np.sin(half)])
    bottom = level(262, 1)
    parts.append(path([(cx + wide, rim), *bottom, (cx - wide, rim)]))
    for k in range(1, 16):  # shading that follows the round wall, longer towards the bottom
        ring = level(22 + k * 15.5, 1); reach = 0.2 + 0.034 * k
        shown = ring[(ring[:, 0] < cx - wide * (1 - reach)) ]
        parts.append(path(shown)); shown = ring[ring[:, 0] > cx + wide * (1 - reach * 0.45)]
        parts.append(path(shown))
    for grow in (0, 16): parts.append(path(np.column_stack([cx + (wide + grow) * np.cos(turn), rim + (deep + grow * 0.4) * np.sin(turn)]), closed=True))
    for side in (-1, 1):
        for grow in (0, 20):
            bow = np.linspace(-np.pi / 2, np.pi / 2, 40)
            parts.append(path(np.column_stack([cx + side * (wide + (62 + grow) * np.cos(bow)), rim + 95 + (34 + grow) * np.sin(bow)])))
    picture("culinary-agent", parts)

def sizes():
    """Circles whose areas are the bytes that each key exchange sends, measured in the benchmark."""
    rows = [row for row in json.loads((site / "src/data/pq.json").read_text())["results"] if row["kind"] == "kem"]
    total = {row["name"]: row["publicKey"] + row["payload"] for row in rows}
    radius = {name: 560 * (value / max(total.values())) ** 0.5 for name, value in total.items()}
    order, floor = sorted(radius.values()), 1170
    circle = lambda r, kind: f'<circle{f" class={chr(34)}{kind}{chr(34)}" if kind else ""} cx="600" cy="{floor - r:.0f}" r="{r:.0f}"/>'
    parts = []
    for small, large in zip(order, order[1:]):
        steps = max(1, int((large - small) / 17))
        parts += [circle(small + (large - small) * k / steps, "faint") for k in range(1, steps)]
    parts += [circle(r, "" if name != "ML-KEM-768" else "accent") for name, r in radius.items()]
    picture("post-quantum", parts)

def tree():
    """The top of one tree of the exported forest. The accent is the way one fake login link takes through it."""
    data = (site / "public/models/forest.dat").read_bytes()
    if data[:2] == b"\x1f\x8b": data = gzip.decompress(data)
    count = struct.unpack_from("<I", data)[0]
    nodes = np.frombuffer(data, "<u4", count, 4)
    offset, everything = 4 + count * 4, int(nodes.sum())
    right, threshold = (np.frombuffer(data, "<u2", everything, offset + k * everything * 2) for k in (0, 1))
    feature = np.frombuffer(data, "u1", everything, offset + 6 * everything)
    names = json.loads((site / "src/data/forest-features.json").read_text())
    code = "import{linkFeatures}from'./src/lib/links.ts';console.log(JSON.stringify(linkFeatures('http://secure-login.account-verify.com/session?id=83726')))"
    link = json.loads(subprocess.run(["node", "--input-type=module", "-e", code], cwd=site, check=True, capture_output=True, text=True).stdout)
    pick, levels = 3, 9
    root = int(nodes[:pick].sum())
    leaves, lines, accents = [0], [], []
    ring = lambda depth: 1090 * (depth / levels) ** 0.86
    def grow(node, depth, on_way):
        """Returns the angle of the node; a node sits in the middle of its branches."""
        if feature[node] == 255 or depth == levels:
            leaves[0] += 1; return leaves[0] - 0.5
        children = (node + 1, root + int(right[node]))
        goes_left = link[names[feature[node]]] <= threshold[node]
        angles = [grow(child, depth + 1, on_way and goes_left == (k == 0)) for k, child in enumerate(children)]
        middle = sum(angles) / 2
        for k, angle in enumerate(angles): (accents if on_way and goes_left == (k == 0) else lines).append((depth, middle, angle))
        return middle
    grow(root, 0, True)
    def place(depth, angle):
        a = (angle / leaves[0] - 0.5) * np.radians(118)
        return 600 + 0.66 * ring(depth) * np.sin(a), 1165 - ring(depth) * np.cos(a)
    def branch(depth, start, end):
        t = np.linspace(0, 1, 14); ease = t * t * (3 - 2 * t)
        return np.array([place(depth + s, start + (end - start) * e) for s, e in zip(t, ease)])
    parts = [path(branch(*line), "faint" if line[0] > 5 else "") for line in lines] + [path(branch(*line), "accent") for line in accents]
    last = max(accents); px, py = place(last[0] + 1, last[2])
    parts.append(f'<circle class="accent" cx="{px:.0f}" cy="{py:.0f}" r="13"/>')
    picture("phishing", parts)

def hand():
    """A hand that lifts flowing lines, seen from slightly above."""
    n = 240
    y, x = (np.mgrid[0:n, 0:n] + 0.5) / n * 2 - 1
    height = np.zeros((n, n))
    def add(ax, ay, bx, by, ra, rb):
        nonlocal height
        dx, dy = bx - ax, by - ay
        t = np.clip(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1)
        r = ra + (rb - ra) * t
        d = np.hypot(x - ax - t * dx, y - ay - t * dy) / r
        height = np.maximum(height, np.sqrt(np.clip(1 - d * d, 0, 1)) * r ** 0.55)
    add(0.02, 1.25, 0.0, 0.78, 0.25, 0.24); add(-0.02, 0.62, 0.02, 0.3, 0.33, 0.33)
    for shape in ((-0.27, 0.2, -0.43, -0.28, 0.095, 0.085), (-0.09, 0.08, -0.15, -0.5, 0.1, 0.088), (0.11, 0.08, 0.13, -0.46, 0.1, 0.086), (0.29, 0.2, 0.4, -0.2, 0.09, 0.072),
                  (-0.43, -0.26, -0.5, -0.55, 0.083, 0.066), (-0.15, -0.48, -0.17, -0.82, 0.086, 0.068), (0.13, -0.44, 0.15, -0.77, 0.084, 0.066), (0.4, -0.18, 0.46, -0.44, 0.071, 0.058),
                  (-0.26, 0.62, -0.58, 0.26, 0.13, 0.1), (-0.58, 0.27, -0.72, 0.02, 0.098, 0.074)): add(*shape)
    height = gaussian_filter(height, 1.1)
    across = np.linspace(-20, SIZE + 20, n)
    parts = []
    for row in range(58):
        at = row / 57
        line = height[min(n - 1, int(at * (n - 1)))]
        level = 70 + at * 1110
        top = np.column_stack([across, level - line * 82 + 5 * np.sin(across / 210 + at * 5)])
        parts.append(path([(top[0][0], level + 70), *top, (top[-1][0], level + 70)], "ground", tolerance=1.2))
        parts.append(path(top, "accent" if line.max() > 0.12 and row % 6 == 3 else "", tolerance=1.2))
    picture("gestures", parts)

def track():
    """The eight lanes of a 400 m running track, to scale."""
    straight, inner, lane = 84.39, 36.5, 1.22 * 2.4  # lanes drawn wider, so that they can be told apart
    turn = np.radians(-32); scale = 1120 / (straight + 2 * (inner + 8 * lane))
    def oval(r):
        a = np.linspace(-np.pi / 2, np.pi / 2, 70)
        right = np.column_stack([straight / 2 + r * np.cos(a), r * np.sin(a)])
        points = np.vstack([right, -right, right[:1]]) * scale
        return np.column_stack([600 + points[:, 0] * np.cos(turn) - points[:, 1] * np.sin(turn), 600 + points[:, 0] * np.sin(turn) + points[:, 1] * np.cos(turn)])
    parts = [path(oval(inner + k * lane)) for k in range(9)]
    run = oval(inner + 2.5 * lane)
    parts.append(path(run[: int(len(run) * 0.62)], "accent"))
    x, y = run[int(len(run) * 0.62) - 1]
    parts.append(f'<circle class="accent" cx="{x:.0f}" cy="{y:.0f}" r="13"/>')
    picture("sport-agent", parts)

def voice_lines():
    """The opening recording as strings: each line is one band of the cleaned voice, and all sway with its loudness."""
    voice = recording("01_00313_12.2dB", "enhanced")
    width, height, rows, columns = 2400, 1000, 26, 420
    x = np.linspace(0, width, columns)
    at = np.linspace(0, voice.shape[1] - 1, columns)
    loud = gaussian_filter1d(np.interp(at, np.arange(voice.shape[1]), voice[:90].mean(0)), 26)
    loud = (loud - loud.min()) / np.ptp(loud)
    parts = []
    for row in range(rows):
        near = row / (rows - 1)
        band = gaussian_filter1d(np.interp(at, np.arange(voice.shape[1]), voice[3 + row * 4 : 8 + row * 4].mean(0)), 3.2)
        sway = 120 * np.sin(x / width * 2 * np.pi * 1.15 + near * 1.5) + 90 * np.sin(x / width * 2 * np.pi * 2.3 - near * 1.1)
        y = 250 + near * 500 + sway * (0.45 + 0.55 * near) - loud * 90 * (1 - near) - band * 46
        parts.append(path(np.column_stack([x, y]), tolerance=0.6))
    # Used as a mask, so it needs a colour and a width; the colour itself is never seen.
    save(site / "public" / "art" / "voice-lines.svg", parts, width, height, ' stroke="#000" stroke-width="1.6" preserveAspectRatio="xMidYMid slice"')

for draw in (speech, pot, sizes, tree, hand, track, voice_lines): draw()
