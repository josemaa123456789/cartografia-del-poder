#!/usr/bin/env python3
"""Produce un vídeo completo a partir de videos/<carpeta>/guion.json.

    python3 scripts/montar.py videos/<carpeta> [--voz] [--solo-fotogramas]

1. Escribe narracion.txt con el texto de las escenas y genera la voz (scripts/voz.py) si falta o con --voz.
2. Prepara la música (pista de musica/ indicada en el guion, recortada y con fundido).
3. Registra la composición en Remotion y renderiza (motor genérico remotion/src/motor.jsx).
4. Normaliza el volumen a -14 LUFS (YouTube) -> videos/<carpeta>/video.mp4
5. Saca una hoja de fotogramas para revisión -> remotion/out/<id>-hoja.png
"""
import json, re, subprocess, sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
REM = RAIZ / "remotion"


def sh(*cmd, **kw):
    print("$", " ".join(map(str, cmd))[:160], flush=True)
    subprocess.check_call([str(c) for c in cmd], **kw)


def duracion_audio(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]).strip())


def registrar():
    """Regenera remotion/src/generado/index.js con todos los vídeos que tienen voz."""
    lineas, nombres = [], []
    for g in sorted((RAIZ / "videos").glob("*/guion.json")):
        c = g.parent
        if not (c / "palabras.json").exists() or "escenas" not in json.loads(g.read_text()) or not isinstance(json.loads(g.read_text())["escenas"][0], dict) or "texto" not in json.loads(g.read_text())["escenas"][0]:
            continue
        var = "v_" + re.sub(r"\W", "_", c.name)
        lineas.append(f"import {var}g from '../../../videos/{c.name}/guion.json';")
        lineas.append(f"import {var}p from '../../../videos/{c.name}/palabras.json';")
        nombres.append(f"  {{id: '{c.name}', guion: {var}g, palabras: {var}p}},")
    (REM / "src/generado/index.js").write_text("\n".join(lineas) + "\n\nexport default [\n" + "\n".join(nombres) + "\n];\n", encoding="utf-8")


def main(carpeta, voz=False, solo_fotogramas=False):
    c = (RAIZ / carpeta).resolve() if not Path(carpeta).is_absolute() else Path(carpeta)
    g = json.loads((c / "guion.json").read_text(encoding="utf-8"))
    texto = "\n\n".join(e["texto"].strip() for e in g["escenas"])
    txt = c / "narracion.txt"
    if voz or not (c / "narracion.mp3").exists() or not (c / "palabras.json").exists() or not txt.exists() or txt.read_text(encoding="utf-8") != texto:
        txt.write_text(texto, encoding="utf-8")
        sh(sys.executable, RAIZ / "scripts/voz.py", txt)
    pub = REM / "public" / c.name
    pub.mkdir(parents=True, exist_ok=True)
    sh("cp", c / "narracion.mp3", pub / "narracion.mp3")
    dur = duracion_audio(c / "narracion.mp3") + (13 if g.get("formato") == "largo" else 4.5)
    if g.get("musica"):
        sh("ffmpeg", "-v", "error", "-y", "-stream_loop", "-1", "-i", RAIZ / "musica" / g["musica"], "-t", f"{dur:.1f}",
           "-af", f"loudnorm=I=-20.5:TP=-3,afade=t=out:st={dur - 3:.1f}:d=3", "-ar", "44100", pub / "musica.mp3")
    registrar()
    comp = f"V-{c.name}"
    out = REM / "out" / f"{c.name}.mp4"
    if not solo_fotogramas:
        import time
        while subprocess.run(["pgrep", "-f", "scripts/voz.py"], capture_output=True).returncode == 0:
            print("Esperando a que termine la generación de voz…", flush=True); time.sleep(30)
        import os
        nav = ["--browser-executable=/opt/pw-browsers/chromium"] if os.path.exists("/opt/pw-browsers/chromium") else []
        hilos = os.environ.get("CP_HILOS", "3")
        sh("npx", "remotion", "render", "src/index.jsx", comp, out, *nav,
           "--log=error", f"--concurrency={hilos}", "--timeout=180000", "--crf=20", cwd=REM)
        sh("ffmpeg", "-v", "error", "-y", "-i", out, "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000",
           "-c:a", "aac", "-b:a", "192k", c / "video.mp4")
        fuente = c / "video.mp4"
        tot = duracion_audio(fuente)
        tiempos = [tot * k / 9 for k in range(1, 9)]
        fr = []
        for k, ts in enumerate(tiempos):
            f = REM / "out" / f"{c.name}-f{k}.png"
            sh("ffmpeg", "-v", "error", "-y", "-ss", f"{ts:.1f}", "-i", fuente, "-frames:v", "1", "-vf", "scale=270:-1", f)
            fr.append(f)
        sh("ffmpeg", "-v", "error", "-y", *sum([["-i", f] for f in fr], []), "-filter_complex",
           f"hstack={len(fr)}", REM / "out" / f"{c.name}-hoja.png")
        print(f"Listo: {c / 'video.mp4'} ({tot:.1f} s)")


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    main(a[0], voz="--voz" in sys.argv, solo_fotogramas="--solo-fotogramas" in sys.argv)
