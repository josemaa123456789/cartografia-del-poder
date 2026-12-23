#!/usr/bin/env python3
"""Comprueba y completa el catálogo de imágenes de archivo (docs/catalogo-imagenes.json).

    python3 scripts/catalogo_imagenes.py            # solo las entradas sin «elegida»
    python3 scripts/catalogo_imagenes.py --todas    # vuelve a comprobarlas todas

Para cada entrada busca en Wikimedia Commons («commons» primero; luego la imagen principal del artículo «wiki»; si no, la consulta «buscar»), se queda
con la primera imagen de licencia libre (dominio público, CC0, CC BY o CC BY-SA) de al menos 800 px y
apunta archivo, autor, licencia y enlace en «elegida». Escribe docs/catalogo-imagenes.md (tabla) y
docs/catalogo-imagenes.jpg (hoja de miniaturas para revisar de un vistazo).

En un guion se usa así: "imagen": {"catalogo": "maquiavelo", "foco": [50, 28]}.
Necesita red a commons.wikimedia.org (en GitHub Actions funciona; el contenedor de Claude no llega).
"""
import io, json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
CAT = RAIZ / "docs" / "catalogo-imagenes.json"
UA = {"User-Agent": "CartografiaDelPoder/1.1 (https://github.com/josemaa123456789/cartografia-del-poder; canal educativo) python-urllib"}
API = "https://commons.wikimedia.org/w/api.php?"
LIBRE = re.compile(r"public domain|^pd|cc0|cc[ -]by(?![ -]?(nc|nd))(-sa)?|cc[ -]by-sa", re.I)


def api(base=API, **q):
    q.update(format="json", formatversion="2")
    time.sleep(1.2)   # Wikimedia limita a los bots: mejor despacio que con 429
    for k in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(base + urllib.parse.urlencode(q), headers=UA), timeout=60) as r:
                return json.load(r)
        except Exception as e:
            espera = 15 * 2 ** k if "429" in str(e) else 3 * (k + 1)
            print(f"  reintento en {espera} s ({e})", flush=True); time.sleep(espera)
    return {}


NO = re.compile(r"\b(place|square|plaza|street|rue|avenue|avenida|calle|roundabout|statue|estatua|tomb|grave|tumba|plaque|placa|"
                r"signature|firma|stamp|sello|coin|moneda|banknote|billete|logo|monument|monumento|memorial|bust of .* in|map of|building|edificio|bridge|br(ü|ue)cke|puente|gymnasium|school|colegio|instituto|station|haltestelle|estación|airport|aeropuerto|street ?sign|ship|barco)\b", re.I)
COMUNES = {"portrait", "photograph", "retrato", "fotografía", "painting", "copy", "museum", "museo", "the", "of", "de", "del", "la", "el"}


def nucleo(consulta):
    """Palabras que tienen que estar en el nombre del archivo (el apellido o el nombre propio)."""
    pal = [w for w in re.findall(r"[\wÀ-ÿ'-]+", consulta) if w[0].isupper() and w.lower() not in COMUNES and not w.isdigit()]
    return pal[:3]


def sin_acentos(x):
    import unicodedata
    return "".join(c for c in unicodedata.normalize("NFD", x.lower()) if unicodedata.category(c) != "Mn")


def info(titulos):
    d = api(action="query", titles="|".join(titulos), prop="imageinfo", redirects="1",
            iiprop="url|size|extmetadata|mime", iiurlwidth="1600")
    out = {}
    for p in d.get("query", {}).get("pages", []):
        if not p.get("imageinfo"):
            continue
        ii = p["imageinfo"][0]
        meta = ii.get("extmetadata", {})
        limpio = lambda k: re.sub(r"<[^>]+>", "", meta.get(k, {}).get("value", "")).strip()
        out[p["title"]] = {"archivo": p["title"][5:], "url": ii.get("thumburl") or ii["url"], "pagina": ii.get("descriptionurl", ""),
                           "ancho": ii.get("width", 0), "alto": ii.get("height", 0), "mime": ii.get("mime", ""),
                           "autor": limpio("Artist")[:120] or "desconocido", "licencia": limpio("LicenseShortName") or "?"}
    return out


def valida(c):
    return c and LIBRE.search(c["licencia"]) and not re.search(r"\b(NC|ND)\b", c["licencia"]) \
        and max(c["ancho"], c["alto"]) >= 800 and c["mime"] in ("image/jpeg", "image/png", "image/tiff", "image/webp")


def elegir(e):
    nombres = ["File:" + n if not n.startswith("File:") else n for n in e.get("commons", [])]
    if nombres:
        cand = info(nombres)
        for n in nombres:
            # la API normaliza los títulos (guiones bajos, redirecciones): se compara sin distinguir
            for t, c in cand.items():
                if t.replace("_", " ").lower() == n.replace("_", " ").lower() and valida(c):
                    return c, []
        for c in cand.values():
            if valida(c):
                return c, []
    # «wiki»: la imagen principal del artículo de Wikipedia (en inglés salvo «es:Título»); para personas es
    # casi siempre el retrato canónico, mucho más fiable que buscar por palabras.
    if e.get("wiki"):
        lang, _, tit = e["wiki"].rpartition(":") if e["wiki"][:3] in ("es:", "en:", "fr:", "de:", "it:") else ("en", "", e["wiki"])
        r = api(base=f"https://{lang or 'en'}.wikipedia.org/w/api.php?", action="query", titles=tit, redirects="1",
                prop="pageimages", piprop="name", pilicense="free")
        pags = r.get("query", {}).get("pages", [])
        nombre = pags and pags[0].get("pageimage")
        if nombre:
            c = next(iter(info(["File:" + nombre]).values()), None)
            if valida(c):
                return c, []
            print(f"  la imagen de Wikipedia ({nombre}) no vale: {c and c['licencia']}", flush=True)
        else:
            print(f"  Wikipedia «{e['wiki']}» sin imagen libre", flush=True)
    if not e.get("buscar"):
        return None, []
    claves = [sin_acentos(w) for w in (e.get("debe") or nucleo(e["buscar"]))]
    consultas = [e["buscar"], " ".join(e["buscar"].split()[:3])]
    for consulta in consultas:
        r = api(action="query", list="search", srsearch=consulta, srnamespace="6", srlimit="20")
        titulos = [x["title"] for x in r.get("query", {}).get("search", [])
                   if not NO.search(x["title"]) and (not claves or any(c in sin_acentos(x["title"]) for c in claves))]
        if not titulos:
            print(f"  sin candidatos para «{consulta}» (claves {claves})", flush=True)
            continue
        cand = {}
        for j in range(0, len(titulos), 10):
            cand.update(info(titulos[j:j + 10]))
        buenas = [cand[t] for t in titulos if t in cand and valida(cand[t])]
        if buenas:
            return buenas[0], [b["archivo"] for b in buenas[1:4]]
        print(f"  {len(titulos)} candidatos, ninguno libre y de 800 px o más", flush=True)
    return None, []


def hoja(cat):
    from PIL import Image, ImageDraw, ImageFont
    items = [(k, e["elegida"]) for k, e in cat.items() if e.get("elegida")]
    if not items:
        return
    col, w, h = 8, 220, 290
    filas = (len(items) + col - 1) // col
    lienzo = Image.new("RGB", (col * w, filas * h), (16, 18, 22))
    d = ImageDraw.Draw(lienzo)
    try:
        f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
    except OSError:
        f = ImageFont.load_default()
    for i, (k, c) in enumerate(items):
        x, y = (i % col) * w, (i // col) * h
        url = re.sub(r"/(\d+)px-", "/330px-", c["url"]) if "/thumb/" in c["url"] else c["url"]
        for intento in range(4):
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                    im = Image.open(io.BytesIO(r.read())).convert("RGB")
                im.thumbnail((w - 10, h - 40))
                lienzo.paste(im, (x + (w - im.width) // 2, y + 5))
                break
            except Exception as e:
                if "429" in str(e) and intento < 3:
                    time.sleep(10 * (intento + 1)); continue
                d.text((x + 8, y + 100), f"sin miniatura\n{e}"[:60], fill=(200, 80, 80), font=f)
                break
        d.text((x + 6, y + h - 32), k[:26], fill=(240, 200, 80), font=f)
        d.text((x + 6, y + h - 16), c["licencia"][:28], fill=(170, 170, 170), font=f)
        time.sleep(1)
    lienzo.save(RAIZ / "docs" / "catalogo-imagenes.jpg", quality=72)


def main(todas=False):
    datos = json.loads(CAT.read_text(encoding="utf-8"))
    cat = datos["imagenes"]
    for k, e in cat.items():
        if e.get("elegida") and not todas:
            continue
        print(f"· {k}: {e.get('buscar', '')}", flush=True)
        c, alt = elegir(e)
        if c:
            e["elegida"] = c
            e["alternativas"] = alt
            e.pop("fallo", None)
        else:
            e.pop("elegida", None)
            e["fallo"] = "sin imagen libre de 800 px o más"
        time.sleep(0.5)
    CAT.write_text(json.dumps(datos, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    lineas = ["# Catálogo de imágenes de archivo", "",
              "Generado por `scripts/catalogo_imagenes.py` (flujo «Catálogo de imágenes»). Uso en un guion: "
              "`\"imagen\": {\"catalogo\": \"<clave>\"}`. Miniaturas: `docs/catalogo-imagenes.jpg`.", "",
              "| Clave | Archivo | Autor | Licencia | Tamaño | Alternativas |", "|---|---|---|---|---|---|"]
    for k, e in cat.items():
        c = e.get("elegida")
        if c:
            lineas.append(f"| {k} | [{c['archivo']}]({c['pagina']}) | {c['autor'].replace('|', '/')} | {c['licencia']} | "
                          f"{c['ancho']}×{c['alto']} | {', '.join(e.get('alternativas', []))} |")
        else:
            lineas.append(f"| {k} | — | — | — | — | {e.get('fallo', '')} |")
    (RAIZ / "docs" / "catalogo-imagenes.md").write_text("\n".join(lineas) + "\n", encoding="utf-8")
    hoja(cat)
    ok = sum(1 for e in cat.values() if e.get("elegida"))
    print(f"Listo: {ok}/{len(cat)} imágenes con licencia libre")


if __name__ == "__main__":
    main(todas="--todas" in sys.argv)
