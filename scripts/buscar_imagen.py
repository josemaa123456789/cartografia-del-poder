#!/usr/bin/env python3
"""Busca en los catálogos de imágenes (docs/catalogo-imagenes.json y docs/catalogo/*.json).

    python3 scripts/buscar_imagen.py felipe ii            # las 15 mejores
    python3 scripts/buscar_imagen.py batalla lepanto -n 30

Devuelve la clave que va en el guion ("imagen": {"catalogo": "<clave>"}), el título, la licencia y el tamaño.
Orden: todas las palabras en el título primero, luego por descripción y archivo, y a igualdad por enlaces en Wikipedia.
"""
import json, sys, unicodedata
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent


def norm(x):
    return "".join(c for c in unicodedata.normalize("NFD", (x or "").lower()) if unicodedata.category(c) != "Mn")


def todo():
    cat = {}
    viejo = RAIZ / "docs" / "catalogo-imagenes.json"
    if viejo.exists():
        for k, e in json.loads(viejo.read_text(encoding="utf-8")).get("imagenes", {}).items():
            if e.get("elegida"):
                cat[k] = {"titulo": k.replace("_", " "), "descripcion": e.get("buscar", ""), "grupo": "manual", "enlaces": 999, **e["elegida"]}
    for f in sorted((RAIZ / "docs" / "catalogo").glob("*.json")):
        if f.name != "consultas.json":
            for k, e in json.loads(f.read_text(encoding="utf-8")).items():
                cat.setdefault(k, {**e, "grupo": f.stem})
    return cat


def buscar(palabras, n=15):
    ps = [norm(p) for p in palabras]
    res = []
    for k, e in todo().items():
        t, d, a = norm(e.get("titulo")), norm(e.get("descripcion")) + " " + norm(e.get("eswiki")), norm(e.get("archivo"))
        if all(p in t for p in ps):
            nivel = 3
        elif all(p in t + " " + d for p in ps):
            nivel = 2
        elif all(p in t + " " + d + " " + a for p in ps):
            nivel = 1
        else:
            continue
        res.append((nivel, e.get("enlaces", 0), k, e))
    res.sort(key=lambda r: (-r[0], -r[1]))
    return res[:n]


if __name__ == "__main__":
    args = sys.argv[1:]
    n = 15
    if "-n" in args:
        i = args.index("-n"); n = int(args[i + 1]); del args[i:i + 2]
    for nivel, enl, k, e in buscar(args, n):
        print(f"{k}\n    {e.get('titulo')} · {e.get('descripcion', '')[:70]}\n    {e.get('grupo')} · {e.get('licencia')} · "
              f"{e.get('ancho')}×{e.get('alto')} · {e.get('archivo', '')[:70]}")
