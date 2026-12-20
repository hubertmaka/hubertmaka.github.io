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

CLIPS = {"a": "00_00412_-0.7dB", "b": "15_00300_-1.2dB", "c": "16_00255_3.0dB", "d": "08_00395_6.9dB"}
repo, out = Path(sys.argv[1]), Path(sys.argv[2])
WIDTH, HEIGHT = 1400, 200

def mel_bank(n_fft_bins, rate):
    mel = lambda f: 2595 * np.log10(1 + f / 700)
    edges = 700 * (10 ** (np.linspace(mel(60), mel(rate / 2), HEIGHT + 2) / 2595) - 1)
    freqs = np.linspace(0, rate / 2, n_fft_bins)
    bank = np.array([np.interp(freqs, [lo, mid, hi], [0, 1, 0]) for lo, mid, hi in zip(edges, edges[1:], edges[2:])])
    return bank / np.maximum(bank.sum(1, keepdims=True), 1e-9)

for key, folder in CLIPS.items():
    for kind in ("noisy", "enhanced", "clean"):
        source = repo / "examples" / "test" / folder / f"{kind}.wav"
        rate, x = wavfile.read(source)
        x = x.astype(np.float64) / (32768 if x.dtype == np.int16 else 1)
        hop = max(1, len(x) // WIDTH)
        _, _, z = stft(x, rate, nperseg=1024, noverlap=1024 - hop, nfft=2048)
        power = mel_bank(z.shape[0], rate) @ (np.abs(z[:, :WIDTH]) ** 2)
        level = 10 * np.log10(power + 1e-12)
        top = np.percentile(level, 99.7)
        alpha = np.clip((level - (top - 52)) / 52, 0, 1) ** 1.35
        alpha = (np.round(alpha[::-1] * 31) / 31 * 255).astype(np.uint8)
        rgba = np.zeros((*alpha.shape, 4), np.uint8); rgba[..., 3] = alpha
        Image.fromarray(rgba).save(out / "spectrograms" / f"{key}-{kind}.webp", quality=1, alpha_quality=45, method=6)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", source, "-ac", "1", "-b:a", "64k", out / "audio" / f"{key}-{kind}.mp3"], check=True)
        print(key, kind, rate, round(len(x) / rate, 2), "rms", round(float(np.sqrt((x ** 2).mean())), 4))
