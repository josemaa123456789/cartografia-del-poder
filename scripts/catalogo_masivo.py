#!/usr/bin/env python3
"""Catálogo masivo de imágenes libres: miles de personajes, batallas, tratados, lugares, cuadros y mapas.

    python3 scripts/catalogo_masivo.py               # todas las consultas de docs/catalogo/consultas.json
    python3 scripts/catalogo_masivo.py personas_espana mapas_antiguos

Fuentes: Wikidata (la imagen principal, P18, de cada elemento que devuelve una consulta SPARQL) y categorías de
Wikimedia Commons. Cada imagen se comprueba en Commons: licencia libre (dominio público, CC0, CC BY, CC BY-SA; nunca
NC/ND), al menos 800 px y formato de foto. Escribe docs/catalogo/<grupo>.json y docs/catalogo/README.md.

En un guion: "imagen": {"catalogo": "<clave>"}. Para encontrar la clave: python3 scripts/buscar_imagen.py felipe ii
Necesita red a Wikidata y Commons (en GitHub Actions funciona; el contenedor de Claude no llega).
"""
import json, re, sys, time, unicodedata, urllib.parse, urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
DIR = RAIZ / "docs" / "catalogo"
UA = {"User-Agent": "CartografiaDelPoder/2.0 (https://github.com/josemaa123456789/cartografia-del-poder; canal educativo) python-urllib"}
COMMONS = "https://commons.wikimedia.org/w/api.php?"
WIKIDATA = "https://www.wikidata.org/w/api.php?"
SPARQL = "https://query.wikidata.org/sparql?"
LIBRE = re.compile(r"public domain|^pd|cc0|cc[ -]by(?![ -]?(nc|nd))(-sa)?|cc[ -]by-sa", re.I)
MIMES = ("image/jpeg", "image/png", "image/tiff", "image/webp")


def pedir(url, tries=5, pausa=1.0):
    time.sleep(pausa)
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={**UA, "Accept": "application/json"}), timeout=120) as r:
                return json.load(r)
        except Exception as e:
            espera = 20 * 2 ** k if "429" in str(e) else 4 * (k + 1)
            print(f"  reintento en {espera} s ({str(e)[:100]})", flush=True); time.sleep(espera)
    return {}


def api(base, **q):
    q.update(format="json", formatversion="2")
    return pedir(base + urllib.parse.urlencode(q))


def slug(x):
    x = "".join(c for c in unicodedata.normalize("NFD", x.lower()) if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "-", x).strip("-")[:60]


def licencias(archivos, video=False):
    """archivo -> datos de Commons, solo los que valen (libres, ≥ 800 px, foto)."""
    out = {}
    archivos = list(dict.fromkeys(archivos))
    for j in range(0, len(archivos), 50):
        lote = ["File:" + a for a in archivos[j:j + 50]]
        d = api(COMMONS, action="query", titles="|".join(lote), prop="imageinfo", iiprop="url|size|extmetadata|mime" + ("|duration" if video else ""),
                iiurlwidth="1600", iiextmetadatafilter="Artist|LicenseShortName|ImageDescription")
        norm = {n["to"]: n["from"] for n in d.get("query", {}).get("normalized", [])}
        for p in d.get("query", {}).get("pages", []):
            if not p.get("imageinfo"):
                continue
            ii = p["imageinfo"][0]
            meta = ii.get("extmetadata", {})
            limpio = lambda k: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", meta.get(k, {}).get("value", ""))).strip()
            lic = limpio("LicenseShortName") or "?"
            if not LIBRE.search(lic) or re.search(r"\b(NC|ND)\b", lic) or max(ii.get("width", 0), ii.get("height", 0)) < (640 if video else 800) \
                    or ii.get("mime") not in (("video/webm", "video/ogg", "application/ogg", "video/mp4", "video/mpeg") if video else MIMES):
                continue
            nombre = norm.get(p["title"], p["title"])[5:]
            out[nombre] = {"archivo": p["title"][5:], "url": ii.get("thumburl") or ii["url"], "pagina": ii.get("descriptionurl", ""),
                           "ancho": ii.get("width", 0), "alto": ii.get("height", 0), "autor": limpio("Artist")[:120] or "desconocido",
                           "licencia": lic, "descripcion_commons": limpio("ImageDescription")[:200]}
            if video:
                out[nombre]["url"] = ii["url"]
                out[nombre]["segundos"] = round(ii.get("duration", 0) or 0)
        if j and j % 1000 == 0:
            print(f"  {j}/{len(archivos)} comprobadas", flush=True)
    return out


def etiquetas(qids):
    out = {}
    for j in range(0, len(qids), 50):
        d = api(WIKIDATA, action="wbgetentities", ids="|".join(qids[j:j + 50]), props="labels|descriptions|sitelinks",
                languages="es|en", sitefilter="eswiki")
        for q, e in d.get("entities", {}).items():
            lab = e.get("labels", {})
            des = e.get("descriptions", {})
            out[q] = {"titulo": (lab.get("es") or lab.get("en") or {}).get("value", q),
                      "descripcion": (des.get("es") or des.get("en") or {}).get("value", ""),
                      "eswiki": e.get("sitelinks", {}).get("eswiki", {}).get("title", "")}
    return out


def de_wikidata(consulta):
    d = pedir(SPARQL + urllib.parse.urlencode({"query": consulta, "format": "json"}), tries=3, pausa=2)
    filas = d.get("results", {}).get("bindings", [])
    print(f"  Wikidata: {len(filas)} elementos con imagen", flush=True)
    pares = []
    for f in filas:
        q = f["e"]["value"].rsplit("/", 1)[-1]
        arch = urllib.parse.unquote(f["img"]["value"].rsplit("/", 1)[-1]).replace("_", " ")
        pares.append((q, arch, int(float(f.get("links", {}).get("value", 0)))))
    ok = licencias([a for _, a, _ in pares])
    eti = etiquetas([q for q, a, _ in pares if a in ok])
    res = {}
    for q, a, l in pares:
        if a in ok and q in eti:
            e = eti[q]
            res[f"{slug(e['titulo'])}-{q.lower()}"] = {"titulo": e["titulo"], "descripcion": e["descripcion"], "qid": q,
                                                      "eswiki": e["eswiki"], "enlaces": l, **ok[a]}
    return res


def de_commons(categorias, sub=40, maximo=1500, video=False):
    archivos, cats = [], []
    for c in categorias:
        cats.append(c)
        r = api(COMMONS, action="query", list="categorymembers", cmtitle="Category:" + c, cmtype="subcat", cmlimit="200")
        cats += [m["title"][9:] for m in r.get("query", {}).get("categorymembers", [])][:sub]
    for c in dict.fromkeys(cats):
        cont = {}
        n = 0
        while n < maximo:
            r = api(COMMONS, action="query", list="categorymembers", cmtitle="Category:" + c, cmtype="file", cmlimit="500", **cont)
            ms = r.get("query", {}).get("categorymembers", [])
            archivos += [m["title"][5:] for m in ms]
            n += len(ms)
            if "continue" not in r:
                break
            cont = {"cmcontinue": r["continue"]["cmcontinue"]}
    print(f"  Commons: {len(archivos)} archivos en {len(set(cats))} categorías", flush=True)
    ok = licencias(archivos, video)
    res = {}
    for a, c in ok.items():
        titulo = re.sub(r"\.\w+$", "", a)
        res[slug(titulo)] = {"titulo": titulo, "descripcion": c.pop("descripcion_commons", ""), **c}
    return res


def main(solo):
    cfg = json.loads((DIR / "consultas.json").read_text(encoding="utf-8"))
    tareas = [(g, "wd", q) for g, q in cfg.get("wikidata", {}).items()] + [(g, "cm", c) for g, c in cfg.get("commons", {}).items()] \
        + [(g, "vid", c) for g, c in cfg.get("videos_commons", {}).items()]
    for g, tipo, q in tareas:
        if solo and g not in solo:
            continue
        print(f"· {g}", flush=True)
        try:
            res = de_wikidata(q) if tipo == "wd" else de_commons(q, video=(tipo == "vid"))
        except Exception as e:
            print(f"AVISO {g}: {e}", flush=True); continue
        if not res:
            print(f"AVISO {g}: sin resultados; se deja el archivo anterior", flush=True); continue
        for v in res.values():
            v.pop("descripcion_commons", None)
        (DIR / f"{g}.json").write_text(json.dumps(dict(sorted(res.items())), ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
        print(f"  {g}: {len(res)} imágenes válidas", flush=True)
    filas, total = [], 0
    for f in sorted(DIR.glob("*.json")):
        if f.name == "consultas.json":
            continue
        n = len(json.loads(f.read_text(encoding="utf-8")))
        total += n
        filas.append(f"| {f.stem} | {n:,} |")
    (DIR / "README.md").write_text("# Catálogo masivo de imágenes libres\n\nGenerado por `scripts/catalogo_masivo.py` a partir de "
                                   "`consultas.json`. Buscar: `python3 scripts/buscar_imagen.py <palabras>`. En un guion: "
                                   "`\"imagen\": {\"catalogo\": \"<clave>\"}`.\n\n| Grupo | Imágenes |\n|---|---:|\n" + "\n".join(filas)
                                   + f"\n| **Total** | **{total:,}** |\n", encoding="utf-8")
    print(f"Total: {total} imágenes")


if __name__ == "__main__":
    main(set(sys.argv[1:]))
