#!/usr/bin/env python3
"""Efectos sintéticos de respaldo para las historias (cuando ElevenLabs no puede generarlos): crear(nombre) -> onda mono o None."""
import numpy as np
SR = 44100


def t_(d): return np.arange(int(SR * d)) / SR


def ruido(d, bajo, alto, rng):
    n = int(SR * d); X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
    X *= 1 / (1 + (f / alto) ** 4) * (1 - 1 / (1 + (f / max(bajo, 1)) ** 4)); x = np.fft.irfft(X, n); return x / np.abs(x).max()


def pegar(x, y, s, g=1.0):
    a = int(s * SR); y = y[:max(0, len(x) - a)]; x[a:a + len(y)] += y * g


def crear(nombre):
    r = np.random.default_rng(sum(map(ord, nombre))); s = lambda f, t: np.sin(2 * np.pi * f * t)
    if nombre == "alarma":
        t = t_(3); return sum(s(f, t) / (i + 1) for i, f in enumerate((2100, 3170, 4460))) * (0.35 + 0.65 * (np.sin(2 * np.pi * 14 * t) > 0)) * np.minimum(1, t * 60)
    if nombre == "golpe":
        t = t_(.7); x = np.sin(2 * np.pi * 150 * np.exp(-t * 9) * t) * np.exp(-t * 16) + ruido(.7, 300, 5000, r) * np.exp(-t * 45)
        for a in (.12, .2, .26): pegar(x, s(2600 + 900 * a, t) * np.exp(-t * 40), a, .25)
        return x
    if nombre in ("impacto", "impacto_comico"):
        t = t_(1.8); g = lambda k: np.sin(2 * np.pi * np.cumsum(48 + 60 * np.exp(-t * 14)) / SR) * np.exp(-t * k) + .5 * ruido(1.8, 40, 900, r) * np.exp(-t * 11)
        if nombre == "impacto": return g(2.6)
        x = np.zeros(int(1.6 * SR)); pegar(x, g(18), 0); pegar(x, g(18), .16); pegar(x, ruido(1.2, 5000, 16000, r) * np.exp(-t_(1.2) * 5), .34, .6); return x
    if nombre == "frenazo":
        t = t_(.7); return ruido(.7, 500, 5000, r) * np.abs(np.sin(2 * np.pi * (9 * t - 6 * t ** 2))) * np.exp(-t * 3) + .5 * np.sin(2 * np.pi * np.cumsum(900 * np.abs(np.sin(t * 13)) + 120) / SR) * np.exp(-t * 4)
    if nombre == "globo":
        t = t_(.16); return np.sin(2 * np.pi * np.cumsum(420 + 700 * t / .16) / SR) * np.exp(-t * 26)
    if nombre in ("cartel", "movil"):
        d = .42; t = t_(d); x = ruido(d, 500, 4500, r) * np.sin(np.pi * t / d) ** 2; pegar(x, crear("globo"), .26, .9 if nombre == "cartel" else 0); return x
    if nombre == "papel":
        t = t_(.6); return ruido(.6, 1200, 9000, r) * np.sin(np.pi * t / .6) ** 2 * (.5 + .5 * np.abs(np.interp(t, np.linspace(0, .6, 40), r.standard_normal(40))))
    if nombre in ("lapiz", "tachar"):
        d = 1.2 if nombre == "lapiz" else .3; t = t_(d); return ruido(d, 2200, 7500, r) * (np.abs(np.sin(2 * np.pi * 4.3 * t + np.sin(t * 9))) ** 1.5 if d > 1 else np.sin(np.pi * t / d))
    if nombre == "acierto":
        t = t_(1.2); x = np.zeros(len(t))
        for i, f in enumerate((784, 988, 1319)): pegar(x, (s(f, t) + .3 * s(2 * f, t)) * np.exp(-t * 6), i * .09)
        return x
    if nombre == "interruptor":
        x = np.zeros(int(.2 * SR)); t = t_(.05)
        for a, g in ((0, 1), (.07, .6)): pegar(x, ruido(.05, 1500, 7000, r) * np.exp(-t * 200), a, g)
        return x
    if nombre == "telefono":
        t = t_(2); return (s(165, t) + .5 * s(330, t) + .25 * ruido(2, 100, 900, r)) * ((t % 1) < .55)
    if nombre == "reloj_pared":
        x = np.zeros(10 * SR); t = t_(.06)
        for i in range(10): pegar(x, (s(1800 if i % 2 else 1450, t) + .5 * ruido(.06, 1000, 6000, r)) * np.exp(-t * 130), i + .1)
        return x
    if nombre == "bici":
        x = ruido(7, 200, 1500, r) * .12; t = t_(.012)
        for a in np.arange(0, 6.9, .075): pegar(x, ruido(.012, 2500, 8000, r) * np.exp(-t * 500), a, .5)
        return x
    if nombre == "puerta":
        t = t_(1.6); x = np.zeros(len(t))
        for a in r.uniform(0, .6, 9): pegar(x, s(r.uniform(3500, 6500), t) * np.exp(-t * 35), a, .35)
        pegar(x, np.sin(2 * np.pi * 95 * t) * np.exp(-t * 22) + ruido(1.6, 200, 2500, r) * np.exp(-t * 45), .85); return x
    if nombre == "ronquido":
        t = t_(2.2); return ruido(2.2, 90, 1100, r) * (np.sin(2 * np.pi * 27 * t) > .1) * np.sin(np.pi * np.minimum(t / 1.3, 1)) + .15 * ruido(2.2, 900, 4000, r) * np.sin(np.pi * np.clip((t - 1.4) / .8, 0, 1))
    if nombre == "aplausos":
        x = np.zeros(8 * SR); p = ruido(.03, 700, 4500, r) * np.exp(-t_(.03) * 160)
        for a in r.uniform(0, 7.9, 1500): pegar(x, p, a, r.uniform(.2, 1))
        t = t_(8); return x * np.minimum(1, t * 2) * np.minimum(1, (8 - t) / 3)
    if nombre in ("calle", "murmullo", "oficina", "super", "plancha", "parque"):
        b, a = dict(calle=(40, 500), murmullo=(180, 900), oficina=(60, 400), super=(120, 900), plancha=(2500, 11000), parque=(200, 1200))[nombre]
        t = t_(10); x = ruido(10, b, a, r) * .35 * (1 + .4 * np.interp(t, np.linspace(0, 10, 50 if nombre == "murmullo" else 9), r.uniform(-1, 1, 50 if nombre == "murmullo" else 9)))
        if nombre == "plancha":
            for q in r.uniform(0, 9.9, 260): pegar(x, ruido(.008, 2000, 12000, r), q, r.uniform(.1, .6))
        if nombre == "oficina":
            for q in np.cumsum(r.exponential(.16, 55)): pegar(x, ruido(.02, 1500, 6000, r) * np.exp(-t_(.02) * 250), min(q, 9.8), r.uniform(.1, .35))
        if nombre == "super":
            for q in (1.2, 1.9, 4.4, 7.1, 7.7): pegar(x, s(1900, t_(.12)), q, .25)
        if nombre == "parque":
            for q in r.uniform(0, 9.4, 14):
                u = t_(.14); f0 = r.uniform(2800, 4600)
                for k in range(r.integers(2, 5)): pegar(x, np.sin(2 * np.pi * np.cumsum(f0 + 900 * np.sin(u * 60)) / SR) * np.sin(np.pi * u / .14), q + k * .17, .22)
        return x
    return None
