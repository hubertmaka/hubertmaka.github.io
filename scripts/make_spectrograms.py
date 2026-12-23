"""Turn the thesis recordings into small MP3 files and alpha-mask spectrograms.

Usage: python make_spectrograms.py <speech-enhancement repo> <output directory>
The mask stores loudness as opacity, so the site can tint it with its own colours.
"""
import subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.io import wavfile
from scipy.signal import stft

# "a" opens the page. "b" to "e" are, for each of the four test speakers, the example with the highest DNSMOS after cleaning.
# "f" and "g" are noisier. High DNSMOS is not enough there: words get lost, so these two were picked by what Whisper still understands.
CLIPS = {"a": "01_00313_12.2dB", "b": "02_00551_14.4dB", "c": "04_00212_14.3dB", "d": "11_00440_8.1dB", "e": "09_00220_6.0dB",
         "f": "16_00255_3.0dB", "g": "19_00080_-0.2dB"}
repo, out = Path(sys.argv[1]), Path(sys.argv[2])
SIZES = {"a": (2800, 360)}  # the opening picture is as wide as the window
USUAL = (1400, 200)

def mel_bank(n_fft_bins, rate, height):
    mel = lambda f: 2595 * np.log10(1 + f / 700)
    edges = 700 * (10 ** (np.linspace(mel(60), mel(rate / 2), height + 2) / 2595) - 1)
    freqs = np.linspace(0, rate / 2, n_fft_bins)
    bank = np.array([np.interp(freqs, [lo, mid, hi], [0, 1, 0]) for lo, mid, hi in zip(edges, edges[1:], edges[2:])])
    return bank / np.maximum(bank.sum(1, keepdims=True), 1e-9)

def load(path):
    rate, x = wavfile.read(path)
    return rate, x.astype(np.float64) / (32768 if x.dtype == np.int16 else 1)

for key, folder in CLIPS.items():
    width, height = SIZES.get(key, USUAL)
    # One gain per recording, the same for all its versions: clips become equally loud, the comparison stays fair.
    versions = [load(repo / "examples" / "test" / folder / f"{kind}.wav")[1] for kind in ("noisy", "enhanced", "clean")]
    gain = min(0.06 / np.sqrt((versions[0] ** 2).mean()), 0.89 / max(np.abs(x).max() for x in versions))
    for kind in ("noisy", "enhanced", "clean")[: 2 if key == "a" else 3]:  # the opening has no original to compare
        source = repo / "examples" / "test" / folder / f"{kind}.wav"
        rate, x = load(source)
        hop = max(1, len(x) // width)
        _, _, z = stft(x, rate, nperseg=1024, noverlap=1024 - hop, nfft=2048)
        power = mel_bank(z.shape[0], rate, height) @ (np.abs(z[:, :width]) ** 2)
        level = 10 * np.log10(power + 1e-12)
        top = np.percentile(level, 99.7)
        alpha = np.clip((level - (top - 52)) / 52, 0, 1) ** 1.35
        alpha = (np.round(alpha[::-1] * 31) / 31 * 255).astype(np.uint8)
        rgba = np.zeros((*alpha.shape, 4), np.uint8); rgba[..., 3] = alpha
        Image.fromarray(rgba).save(out / "spectrograms" / f"{key}-{kind}.webp", quality=1, alpha_quality=45, method=6)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", source, "-ac", "1", "-af", f"volume={gain:.4f}", "-b:a", "64k", out / "audio" / f"{key}-{kind}.mp3"], check=True)
        print(key, kind, rate, round(len(x) / rate, 2), "gain", round(gain, 2), "rms", round(float(np.sqrt((x ** 2).mean()) * gain), 4))
