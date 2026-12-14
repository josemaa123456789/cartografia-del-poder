#!/usr/bin/env python3
"""Genera planchas de relieve sombreado (Web Mercator) para el fondo de los mapas.

Fuente: Terrain Tiles de AWS Open Data (formato terrarium; SRTM, GMTED2010, ETOPO1, EU-DEM…),
uso libre con atribución. Salida: remotion/public/relieve/<nombre>.jpg en gris, donde 128 = llano
(neutro para la mezcla «overlay»), y relieve/planchas.json con los límites de cada plancha.

Uso: python3 scripts/relieve.py
"""
import io, json, math, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image

URL = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"
OUT = Path(__file__).resolve().parents[1] / "remotion" / "public" / "relieve"
PLANCHAS = {  # nombre: (zoom, lon0, lat0, lon1, lat1)
    "mundo": (4, -180, -85.05, 180, 85.05),
    "europa": (6, -32, 24, 52, 72),
    "iberia": (8, -19, 26.8, 5.5, 44.6),
}

def lon2x(lon, z): return (lon + 180) / 360 * 2 ** z
def lat2y(lat, z):
    r = math.radians(lat); return (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * 2 ** z
def x2lon(x, z): return x / 2 ** z * 360 - 180
def y2lat(y, z): return math.degrees(math.atan(math.sinh(math.pi * (1 - 2 * y / 2 ** z))))

def tesela(z, x, y):
    for _ in range(4):
        try:
            with urllib.request.urlopen(URL.format(z=z, x=x, y=y), timeout=30) as r:
                a = np.asarray(Image.open(io.BytesIO(r.read())).convert("RGB"), dtype=np.float32)
            return a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
        except Exception as e:
            err = e
    raise err

def plancha(nombre, z, lon0, lat0, lon1, lat1):
    x0, x1 = int(lon2x(lon0, z)), int(math.ceil(lon2x(lon1, z)))
    y0, y1 = int(lat2y(lat1, z)), int(math.ceil(lat2y(lat0, z)))
    xs, ys = range(x0, x1), range(y0, y1)
    print(f"{nombre}: z{z}, {len(xs)}×{len(ys)} teselas", flush=True)
    with ThreadPoolExecutor(16) as ex:
        filas = [list(ex.map(lambda x: tesela(z, x, y), xs)) for y in ys]
    dem = np.block(filas)
    mar = dem <= 0
    dem = np.where(mar, 0, dem)                 # el mar, llano (el fondo marino no se ve)
    # tamaño del píxel en metros (varía con la latitud en Mercator)
    lat_px = np.array([y2lat(y0 + (i + 0.5) / 256, z) for i in range(dem.shape[0])])
    m = 40075016.7 / (256 * 2 ** z) * np.cos(np.radians(lat_px))[:, None]
    gy, gx = np.gradient(dem)
    gx, gy = gx / m, gy / m
    exag = {4: 14, 6: 7, 8: 3.5}.get(z, 4)
    pend = np.arctan(exag * np.hypot(gx, gy))
    asp = np.arctan2(-gx, gy)
    az, alt = math.radians(315), math.radians(45)
    hs = np.sin(alt) * np.cos(pend) + np.cos(alt) * np.sin(pend) * np.cos(az - asp)
    llano = math.sin(alt)
    dev = np.clip((hs - llano) * 1.0, -1, 1)
    rgba = np.zeros(dem.shape + (4,), np.uint8)
    rgba[..., :3] = np.where(dev > 0, 255, 0)[..., None].astype(np.uint8)
    rgba[..., 3] = np.where(mar, 0, np.abs(dev) * 255).astype(np.uint8)
    # límites reales de la plancha (bordes de las teselas)
    lim = [x2lon(x0, z), y2lat(y1, z), x2lon(x1, z), y2lat(y0, z)]
    OUT.mkdir(parents=True, exist_ok=True)
    Image.fromarray(rgba, "RGBA").save(OUT / f"{nombre}.webp", quality=82, method=4)
    print(f"  {rgba.shape[1]}×{rgba.shape[0]} px, límites {[round(v, 3) for v in lim]}", flush=True)
    return {"archivo": f"relieve/{nombre}.webp", "z": z, "lim": lim}

if __name__ == "__main__":
    nombres = sys.argv[1:] or list(PLANCHAS)
    info = {n: plancha(n, *PLANCHAS[n]) for n in nombres}
    (OUT / "planchas.json").write_text(json.dumps(info, indent=1))
