"""Piezas comunes de los guiones de Good Luck, Ollie. Lo usa videos/<carpeta>/historia.py con: from guion_historia import *"""
import json
from pathlib import Path
P, MU = [], ["comedia"]
def plano(f, n, a=(), o=(), **k): P.append(dict(f=f, n=n, a=list(a), o=list(o), musica=MU[0], **k))
def L(q, txt, tono=None, pausa=0, **d):   # frase: quién, texto, tono de ElevenLabs, pausa después; lee=/idioma= si no es lo escrito
    if tono: d["tono"] = f"[{tono}]"
    return [q, txt, pausa, d] if d else [q, txt, pausa]
def N(txt, tono=None, pausa=0, **d): return L("N", txt, tono, pausa, **d)
def A(q, x, **k): return dict(q=q, x=x, **k)
def G(txt, x, y, **k): return dict(t="globo", txt=txt, x=x, y=y, **k)
def C(txt, **k): return dict(t="cartel", txt=txt, **k)

VOCES = {"N": "VCgLBmBjldJmfphyB8sZ", "leo": "yl2ZDV1MzN4HbQJbMihG", "dani": "6OzrBCQf8cjERkYgzSg8", "padre": "pCL8Ua4MoAGISUaDmw69", "marta": "WtA85syCrJwasGeHGH2p",
         "samir": "q0IMILNRPxOgtBTS4taI", "delegado": "1riC9LCgsmhq4ZULTvAz", "abuela": "5u41aNhyCU6hXOcjPPv0", "madre": "A0g6t0RQc9zkMPsGNEIG"}
def guardar(archivo, titulo, version=1):
    (Path(archivo).parent / "historia.json").write_text(json.dumps({"titulo": titulo, "version": version, "idioma": "en", "voces": VOCES, "planos": P}, ensure_ascii=False, indent=0), encoding="utf-8")
    txt = [x[1] for p in P for x in p["n"]]
    print(len(P), "planos", len(txt), "frases", sum(map(len, txt)), "caracteres", sum(len(t.split()) for t in txt), "palabras")
