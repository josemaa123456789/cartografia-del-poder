#!/usr/bin/env python3
"""Revisión de una historia: hojas de fotogramas y comprobación de cada frase con Whisper (solo la voz, sin música).
    python3 scripts/revision_historia.py video.mp4 voz.wav tiempos.json carpeta_salida"""
import difflib, json, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
from faster_whisper import WhisperModel
sys.path.insert(0, str(Path(__file__).parent))
from voz import norm
video, voz, tm, out = sys.argv[1:]; out = Path(out); out.mkdir(parents=True, exist_ok=True)
F = json.load(open(tm))["frases"]; idioma = json.load(open(Path(tm).with_name("historia.json"))).get("idioma", "es"); a, sr = sf.read(voz, dtype="float32"); m = WhisperModel("small", device="cpu", compute_type="int8")
L = []
for i, f in enumerate(F):
    x = a[max(0, int((f["s"] - .08) * sr)):int((f["e"] + .08) * sr)]
    o = " ".join(s.text.strip() for s in m.transcribe(np.pad(x, 4000), language=idioma, beam_size=3)[0])
    r = difflib.SequenceMatcher(None, "".join(map(norm, f["txt"].split())), "".join(map(norm, o.split()))).ratio()
    ppm = len(f["txt"].split()) / (f["e"] - f["s"]) * 60
    L.append(f"{'!!' if r < .88 else '  '} {i:3d} {f['s']:6.1f} {f['q']:8s} {r:.2f} {ppm:4.0f}ppm | {f['txt']}" + (f"  || OÍDO: {o}" if r < .88 else ""))
ebur = subprocess.run(["ffmpeg", "-hide_banner", "-i", video, "-af", "ebur128=peak=true", "-vn", "-f", "null", "-"], capture_output=True, text=True).stderr
(out / "voz.txt").write_text("\n".join(L) + "\n\n" + ebur[ebur.rfind("Summary"):], encoding="utf-8")
sel = "+".join(f"eq(n,{int((f['s'] * .3 + f['e'] * .7) * 30)})" for f in F)
subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", video, "-vf", f"select='{sel}',scale=480:-2,tile=5x5:padding=3", "-fps_mode", "vfr", "-q:v", "5", str(out / "hoja%d.jpg")])
print("\n".join(l for l in L if l.startswith("!!")))
