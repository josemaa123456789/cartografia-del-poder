#!/usr/bin/env python3
"""Comunidades y ciudades autónomas de España (Natural Earth 10 m, dominio público) para coropletas.
Uso: python3 scripts/ccaa.py ne_10m_admin_1_states_provinces.geojson"""
import json, sys
from pathlib import Path
from shapely.geometry import shape, mapping
from shapely.ops import unary_union

NOMBRES = {"Canary Is.": "Canarias", "Valenciana": "Comunitat Valenciana", "Foral de Navarra": "Navarra",
           "Murcia": "Región de Murcia", "Madrid": "Comunidad de Madrid", "Islas Baleares": "Illes Balears",
           "Asturias": "Principado de Asturias"}
d = json.load(open(sys.argv[1]))
grupos = {}
for f in d["features"]:
    p = f["properties"]
    if p.get("adm0_a3") != "ESP": continue
    grupos.setdefault(p["region"], []).append(shape(f["geometry"]))

def red(o):
    if isinstance(o, (list, tuple)):
        return [red(v) for v in o] if not isinstance(o[0], (int, float)) else [round(o[0], 3), round(o[1], 3)]
    return o
fs = []
for reg, geoms in sorted(grupos.items()):
    g = unary_union(geoms).simplify(0.006, preserve_topology=True)
    gm = mapping(g); gm = {"type": gm["type"], "coordinates": red(gm["coordinates"])}
    nombre = NOMBRES.get(reg, reg)
    c = g.representative_point()
    fs.append({"type": "Feature", "properties": {"id": nombre, "c": [round(c.x, 2), round(c.y, 2)]}, "geometry": gm})
sal = Path(__file__).resolve().parents[1] / "remotion" / "public" / "espana-ccaa.json"
sal.write_text(json.dumps({"type": "FeatureCollection", "features": fs}, ensure_ascii=False, separators=(",", ":")))
print(sal, sal.stat().st_size, "bytes,", len(fs), "regiones:", [f["properties"]["id"] for f in fs])
