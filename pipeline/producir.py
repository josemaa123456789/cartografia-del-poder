#!/usr/bin/env python3
"""Cartografía del Poder: convierte un guion en JSON en un vídeo MP4.

Uso:  python3 pipeline/producir.py videos/<carpeta>/guion.json

El guion define el formato (short 1080x1920 o largo 1920x1080) y una lista de
escenas. Cada escena tiene una narración y un visual (mapa, cifra, barras o
título). Para cada escena se genera la voz, una imagen base con un zoom lento y
los subtítulos sincronizados por bloques. Al final se concatenan las escenas y
se crea la miniatura.

Voz: TTS_PROVEEDOR=kokoro (neuronal, local y gratuita; por defecto) | elevenlabs | openai | espeak.
"""
import json, os, re, subprocess, sys, tempfile, textwrap, urllib.request
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
CACHE = RAIZ / ".cache"
GEO_URL = ("https://raw.githubusercontent.com/nvkelso/natural-earth-vector/"
           "master/geojson/ne_50m_admin_0_countries.geojson")
FUENTE = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FUENTE_N = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

# Identidad visual del canal
FONDO, MAR, TIERRA, BORDE = "#0d1b2a", "#10263b", "#2b3d52", "#4a6078"
ORO, TEXTO, GRIS = "#e0a526", "#f2efe6", "#9fb0c3"
FPS = 30


def sh(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.exit(f"Error en {' '.join(map(str, cmd[:3]))}…\n{r.stderr[-1500:]}")
    return r.stdout


def duracion(audio):
    return float(sh(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                     "-of", "csv=p=0", str(audio)]).strip())


# ---------- Voz ----------
def voz(texto, salida):
    prov = os.environ.get("TTS_PROVEEDOR", "kokoro")
    if prov == "kokoro":
        import soundfile as sf
        from kokoro_onnx import Kokoro
        d = CACHE / "tts"; d.mkdir(parents=True, exist_ok=True)
        base = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
        for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
            if not (d / f).exists():
                urllib.request.urlretrieve(base + f, d / f)
        global _KOKORO
        if "_KOKORO" not in globals():
            _KOKORO = Kokoro(str(d / "kokoro-v1.0.onnx"), str(d / "voices-v1.0.bin"))
        a, sr = _KOKORO.create(texto, voice=os.environ.get("KOKORO_VOZ", "em_alex"),
                               speed=float(os.environ.get("KOKORO_VELOCIDAD", "1.0")), lang="es")
        wav = salida.with_suffix(".wav"); sf.write(wav, a, sr)
        # limpieza ligera: quitar graves, comprimir y normalizar volumen (-16 LUFS, estándar de YouTube)
        sh(["ffmpeg", "-y", "-i", str(wav), "-af", "highpass=f=70,acompressor=threshold=-20dB:ratio=3,loudnorm=I=-16:TP=-1.5",
            "-ar", "44100", "-ac", "1", str(salida)])
        return
    if prov == "espeak":
        wav = salida.with_suffix(".wav")
        sh(["espeak-ng", "-v", "es", "-s", "150", "-p", "40", "-w", str(wav), texto])
        sh(["ffmpeg", "-y", "-i", str(wav), "-ar", "44100", "-ac", "1", str(salida)])
        return
    if prov == "elevenlabs":
        voz_id = os.environ["ELEVENLABS_VOZ"]
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{voz_id}",
            data=json.dumps({"text": texto, "model_id": "eleven_multilingual_v2"}).encode(),
            headers={"xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "x"),
                     "Content-Type": "application/json", "Accept": "audio/mpeg"})
    elif prov == "openai":
        req = urllib.request.Request(
            "https://api.openai.com/v1/audio/speech",
            data=json.dumps({"model": "gpt-4o-mini-tts", "voice": os.environ.get("OPENAI_VOZ", "onyx"),
                             "input": texto, "instructions": "Narrador sereno de documental, español de España."}).encode(),
            headers={"Authorization": f"Bearer {os.environ.get('OPENAI_API_KEY', 'x')}",
                     "Content-Type": "application/json"})
    else:
        sys.exit(f"TTS_PROVEEDOR desconocido: {prov}")
    mp3 = salida.with_suffix(".mp3")
    mp3.write_bytes(urllib.request.urlopen(req, timeout=120).read())
    sh(["ffmpeg", "-y", "-i", str(mp3), "-ar", "44100", "-ac", "1", str(salida)])


# ---------- Visuales ----------
def paises():
    import geopandas as gpd
    CACHE.mkdir(exist_ok=True)
    f = CACHE / "paises.geojson"
    if not f.exists():
        urllib.request.urlretrieve(GEO_URL, f)
    return gpd.read_file(f)


def lienzo(w, h):
    fig = plt.figure(figsize=(w / 100, h / 100), dpi=100, facecolor=FONDO)
    return fig


def guardar(fig, ruta):
    fig.savefig(ruta, facecolor=fig.get_facecolor())
    plt.close(fig)


def v_mapa(v, w, h, ruta):
    gdf = paises()
    fig = lienzo(w, h)
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_facecolor(MAR); ax.axis("off")
    # centro [lon, lat] y ancho en grados; el alto sale de la proporción del lienzo
    import math
    (cx, cy), dx = v["centro"], v["ancho"]
    k = math.cos(math.radians(cy))          # corrección de latitud (equirectangular)
    dy = dx * h / w * k
    gdf.plot(ax=ax, color=TIERRA, edgecolor=BORDE, linewidth=0.8)
    res = v.get("resaltar", [])
    if res:
        gdf[gdf["ISO_A3"].isin(res) | gdf["ADM0_A3"].isin(res)].plot(
            ax=ax, color="#3f5670", edgecolor=TEXTO, linewidth=1.2)
    for et in v.get("etiquetas", []):
        ax.text(et["lon"], et["lat"], et["texto"], color=et.get("color", GRIS),
                fontsize=et.get("tam", 26) * w / 1080, ha="center", va="center",
                fontweight="bold", family="DejaVu Sans")
    for p in v.get("puntos", []):
        ax.scatter([p["lon"]], [p["lat"]], s=(60 * w / 1080) ** 2, facecolors="none",
                   edgecolors=ORO, linewidths=5 * w / 1080, zorder=5)
    for r in v.get("rutas", []):
        xs, ys = zip(*r["coords"])
        ax.plot(xs, ys, color=ORO, linewidth=4 * w / 1080, linestyle=(0, (4, 3)), zorder=4)
    ax.set_aspect(1 / k)
    ax.set_xlim(cx - dx / 2, cx + dx / 2); ax.set_ylim(cy - dy / 2, cy + dy / 2)
    guardar(fig, ruta)


def v_cifra(v, w, h, ruta):
    fig = lienzo(w, h)
    fig.text(0.5, 0.60, v["cifra"], color=ORO, fontsize=150 * w / 1080, ha="center",
             va="center", fontweight="bold")
    fig.text(0.5, 0.49, "\n".join(textwrap.wrap(v["unidad"], 22)), color=TEXTO,
             fontsize=42 * w / 1080, ha="center", va="top")
    if v.get("fuente"):
        fig.text(0.5, 0.36, "Fuente: " + v["fuente"], color=GRIS, fontsize=24 * w / 1080,
                 ha="center", va="top")
    guardar(fig, ruta)


def v_barras(v, w, h, ruta):
    fig = lienzo(w, h)
    ax = fig.add_axes([0.36, 0.38, 0.56, 0.34]); ax.set_facecolor(FONDO)
    etiquetas = [d["etiqueta"] for d in v["datos"]]
    valores = [d["valor"] for d in v["datos"]]
    colores = [ORO if d.get("destacar") else "#5b7290" for d in v["datos"]]
    barras = ax.barh(etiquetas, valores, color=colores, height=0.6)
    ax.invert_yaxis()
    for b, val in zip(barras, valores):
        ax.text(b.get_width() + max(valores) * 0.02, b.get_y() + b.get_height() / 2,
                f"{val:g}{v.get('sufijo', '')}".replace(".", ","), color=TEXTO,
                fontsize=34 * w / 1080, va="center", fontweight="bold")
    ax.set_xlim(0, max(valores) * 1.30)
    ax.tick_params(colors=TEXTO, labelsize=28 * w / 1080, length=0)
    ax.set_xticks([])
    for s in ax.spines.values(): s.set_visible(False)
    fig.text(0.5, 0.80, "\n".join(textwrap.wrap(v["titulo"], 26)), color=TEXTO,
             fontsize=44 * w / 1080, ha="center", va="center", fontweight="bold")
    if v.get("fuente"):
        fig.text(0.5, 0.33, "Fuente: " + v["fuente"], color=GRIS, fontsize=24 * w / 1080,
                 ha="center", va="top")
    guardar(fig, ruta)


def v_titulo(v, w, h, ruta):
    fig = lienzo(w, h)
    fig.text(0.5, 0.56, "\n".join(textwrap.wrap(v["texto"], 18)), color=TEXTO,
             fontsize=70 * w / 1080, ha="center", va="center", fontweight="bold")
    fig.text(0.5, 0.40, "CARTOGRAFÍA DEL PODER", color=ORO, fontsize=30 * w / 1080,
             ha="center", va="center")
    guardar(fig, ruta)


VISUALES = {"mapa": v_mapa, "cifra": v_cifra, "barras": v_barras, "titulo": v_titulo}


# ---------- Subtítulos ----------
def bloques(texto, n=7):
    pal = texto.split()
    return [" ".join(pal[i:i + n]) for i in range(0, len(pal), n)]


def png_subtitulo(texto, w, h, ruta, short):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    tam = int(58 * w / 1080) if short else int(44 * w / 1920 * 1.4)
    f = ImageFont.truetype(FUENTE, tam)
    lineas = textwrap.wrap(texto, 24 if short else 48)
    alto = len(lineas) * int(tam * 1.25)
    y = int(h * (0.80 if short else 0.86)) - alto // 2
    for l in lineas:
        tw = d.textlength(l, font=f)
        x = (w - tw) / 2
        d.rounded_rectangle([x - 18, y - 8, x + tw + 18, y + tam + 12], 12, fill=(13, 27, 42, 200))
        d.text((x, y), l, font=f, fill=TEXTO)
        y += int(tam * 1.25)
    img.save(ruta)


# ---------- Montaje ----------
def escena(i, esc, w, h, short, tmp):
    audio = tmp / f"e{i}.m4a"
    voz(esc["narracion"], audio)
    d = duracion(audio) + 0.35
    base = tmp / f"e{i}.png"
    VISUALES[esc["visual"]["tipo"]](esc["visual"], w, h, base)
    frames = int(d * FPS)
    zoom = f"zoompan=z='min(1+0.0006*on,1.08)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s={w}x{h}:fps={FPS}"
    # subtítulos repartidos según su longitud
    partes = bloques(esc["narracion"], 6 if short else 10)
    total = sum(len(p) for p in partes)
    entradas, filtro, t, prev = ["-loop", "1", "-i", str(base), "-i", str(audio)], f"[0:v]{zoom}[v0]", 0.0, "v0"
    for k, p in enumerate(partes):
        sp = tmp / f"e{i}s{k}.png"
        png_subtitulo(p, w, h, sp, short)
        entradas += ["-i", str(sp)]
        dur = (d - 0.35) * len(p) / total
        filtro += f";[{prev}][{k + 2}:v]overlay=enable='between(t,{t:.2f},{t + dur:.2f})'[v{k + 1}]"
        prev, t = f"v{k + 1}", t + dur
    salida = tmp / f"e{i}.mp4"
    sh(["ffmpeg", "-y", *entradas, "-filter_complex", filtro, "-map", f"[{prev}]", "-map", "1:a",
        "-t", f"{d:.2f}", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", str(FPS),
        "-c:a", "aac", "-b:a", "160k", "-af", "apad", str(salida)])
    return salida


def miniatura(m, w, h, ruta):
    v = dict(m["visual"]); v.setdefault("tipo", "mapa")
    base = ruta.with_suffix(".base.png")
    VISUALES[v["tipo"]](v, w, h, base)
    img = Image.open(base).convert("RGB")
    d = ImageDraw.Draw(img)
    f = ImageFont.truetype(FUENTE, int(w * 0.085))
    y = int(h * 0.08)
    for l in textwrap.wrap(m["texto"].upper(), 14):
        tw = d.textlength(l, font=f)
        d.rectangle([(w - tw) / 2 - 20, y - 6, (w + tw) / 2 + 20, y + int(w * 0.1)], fill=FONDO)
        d.text(((w - tw) / 2, y), l, font=f, fill=ORO)
        y += int(w * 0.105)
    img.save(ruta); base.unlink()


def main(guion_path):
    guion_path = Path(guion_path).resolve()
    g = json.loads(guion_path.read_text())
    short = g["formato"] == "short"
    w, h = (1080, 1920) if short else (1920, 1080)
    carpeta = guion_path.parent
    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        partes = [escena(i, e, w, h, short, tmp) for i, e in enumerate(g["escenas"])]
        lista = tmp / "lista.txt"
        lista.write_text("".join(f"file '{p}'\n" for p in partes))
        salida = carpeta / "video.mp4"
        sh(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(lista), "-c", "copy", str(salida)])
    if g.get("miniatura"):
        miniatura(g["miniatura"], 1280, 720, carpeta / "miniatura.png")
    print(f"{salida}  ({duracion(salida):.1f} s)")


if __name__ == "__main__":
    main(sys.argv[1])
