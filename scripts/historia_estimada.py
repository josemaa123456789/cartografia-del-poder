#!/usr/bin/env python3
"""Tiempos aproximados (sin gastar voz) para mirar fotogramas: python3 scripts/historia_estimada.py videos/<carpeta>"""
import json, sys
from pathlib import Path
R = Path(__file__).resolve().parent.parent; h = json.loads((R / sys.argv[1] / "historia.json").read_text(encoding="utf-8")); t, F = 0.6, []
for p in h["planos"]:
    for q, x, *_ in p["n"]:
        w = x.split(); d = max(0.8, len(x) / 15.5); s = d / len(w)
        F.append(dict(q=q, txt=x, s=round(t, 2), e=round(t + d, 2), p=[[round(t + i * s, 2), round(t + (i + 1) * s, 2)] for i in range(len(w))])); t += d + 0.25
    t += 0.2
D = R / "remotion/src/historia/datos"; D.mkdir(parents=True, exist_ok=True)
(D / "historia.json").write_text(json.dumps(h, ensure_ascii=False)); (D / "tiempos.json").write_text(json.dumps(dict(frases=F), ensure_ascii=False)); print(round(t), "s")
