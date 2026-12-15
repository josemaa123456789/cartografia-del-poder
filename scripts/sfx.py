#!/usr/bin/env python3
"""Efectos de sonido sintéticos del canal (sin licencias: se generan aquí).
whoosh: barrido de ruido para los movimientos de cámara; pop: entrada de tarjeta; tic: cifra que aparece.
Uso: python3 scripts/sfx.py  ->  remotion/public/sfx/*.wav"""
import wave
from pathlib import Path
import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parents[1] / "remotion" / "public" / "sfx"
rng = np.random.default_rng(7)

def guardar(n, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.7
    est = np.stack([x, x], 1) if x.ndim == 1 else x
    with wave.open(str(OUT / f"{n}.wav"), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((est * 32767).astype("<i2").tobytes())

def whoosh(d=0.9):
    n = int(SR * d); x = rng.standard_normal(n)
    hop, win = 256, 1024; out = np.zeros(n + win); ven = np.hanning(win)
    f = np.fft.rfftfreq(win, 1 / SR)
    for i in range(0, n - win, hop):
        u = i / n
        fc = 250 * (14 ** np.sin(np.pi * u))          # sube y baja
        g = np.exp(-0.5 * (np.log(f + 1) - np.log(fc)) ** 2 / 0.35)
        out[i:i + win] += np.fft.irfft(np.fft.rfft(x[i:i + win] * ven) * g) * ven
    out = out[:n] * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5
    pan = np.linspace(-0.6, 0.6, n)                    # cruza de izquierda a derecha
    return np.stack([out * (1 - pan) / 2, out * (1 + pan) / 2], 1)

def pop(d=0.16):
    t = np.arange(int(SR * d)) / SR
    fr = 900 * np.exp(-t * 18) + 380
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 30) * (1 - np.exp(-t * 900))

def tic(d=0.05):
    t = np.arange(int(SR * d)) / SR
    return (np.sin(2 * np.pi * 2400 * t) + 0.4 * rng.standard_normal(len(t)) * np.exp(-t * 300)) * np.exp(-t * 120)

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    guardar("whoosh", whoosh()); guardar("pop", pop()); guardar("tic", tic())
    print(sorted(p.name for p in OUT.iterdir()))
