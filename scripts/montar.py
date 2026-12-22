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


UA = {"User-Agent": "CartografiaDelPoder/1.0 (canal educativo; bot de producción)"}


def imagenes(g, c, pub):
    """Descarga las imágenes de las escenas (campo «imagen») a remotion/public/<id>/img/.

    - "commons": "File:Nombre.jpg"  -> Wikimedia Commons (licencia libre; autor y licencia a imagenes.md)
    - "url": "https://…"            -> enlace directo (solo dominio público o licencia libre)
    - "archivo": "x.jpg"            -> videos/<carpeta>/img/x.jpg
    El nombre en public/ es el de «archivo» o img<n>.jpg (n = índice de la escena), igual que en motor.jsx.
    """
    import time, urllib.parse, urllib.request
    escenas = [(f"img{i}.jpg", e["imagen"], i) for i, e in enumerate(g["escenas"]) if e.get("imagen")]
    escenas = [(im.get("archivo") or n, im, i) for n, im, i in escenas]
    for i, e in enumerate(g["escenas"]):   # retratos en fila (tarjeta «retratos»)
        if (e.get("tarjeta") or {}).get("tipo") == "retratos":
            escenas += [(f"img{i}_{k}.jpg", p, f"{i}.{k}") for k, p in enumerate(e["tarjeta"].get("personas", []))]
        if e.get("fondo") in ("duo", "mosaico"):   # varias imágenes a la vez
            escenas += [(f"img{i}_m{k}.jpg", p, f"{i}.{k}") for k, p in enumerate(e.get("imagenes", []))]
    if not escenas:
        return
    (pub / "img").mkdir(parents=True, exist_ok=True)
    creditos = ["# Imágenes de archivo", "", "| Escena | Imagen | Autor | Licencia |", "|---|---|---|---|"]
    catalogo = {}
    ruta_cat = RAIZ / "docs" / "catalogo-imagenes.json"
    if ruta_cat.exists():
        catalogo = json.loads(ruta_cat.read_text(encoding="utf-8")).get("imagenes", {})
    for f in sorted((RAIZ / "docs" / "catalogo").glob("*.json")):   # catálogo masivo (scripts/catalogo_masivo.py)
        if f.name != "consultas.json":
            for k, e in json.loads(f.read_text(encoding="utf-8")).items():
                catalogo.setdefault(k, {"elegida": e})
    for nombre, im, i in escenas:
        destino = pub / "img" / nombre
        if im.get("catalogo"):   # imagen ya comprobada en docs/catalogo-imagenes.json
            e = catalogo.get(im["catalogo"], {})
            if e.get("elegida"):
                ce = e["elegida"]
                im = {**im, "url": ce["url"], "autor": ce["autor"], "licencia": ce["licencia"]}
            else:
                im = {**im, "commons": e.get("commons") or [], "buscar": e.get("buscar")}
                if not im["commons"]:
                    print(f"AVISO imagen: «{im['catalogo']}» no está comprobada en el catálogo; va un fondo liso", flush=True)
                    sh("ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "color=c=0x0b1a2a:s=1080x1920", "-frames:v", "1", destino)
                    continue
        if im.get("commons"):
            # «commons» puede ser un nombre o una lista de alternativas (se usa la primera que exista)
            pag, titulo = {}, None
            for alt in ([im["commons"]] if isinstance(im["commons"], str) else im["commons"]):
                titulo = alt if alt.startswith("File:") else "File:" + alt
                q = urllib.parse.urlencode({"action": "query", "titles": titulo, "prop": "imageinfo", "format": "json", "redirects": "1",
                                            "iiprop": "url|extmetadata", "iiurlwidth": "1920"})
                try:
                    with urllib.request.urlopen(urllib.request.Request("https://commons.wikimedia.org/w/api.php?" + q, headers=UA), timeout=60) as r:
                        pag = next(iter(json.load(r)["query"]["pages"].values()))
                except Exception as err:
                    print(f"AVISO imagen: Wikimedia Commons no responde ({err})", flush=True); pag = {}
                if "imageinfo" in pag:
                    break
                print(f"AVISO imagen: no existe {titulo} en Wikimedia Commons", flush=True)
            if "imageinfo" not in pag:   # no se para la producción del día: fondo oscuro y aviso en la revisión
                print(f"AVISO imagen: escena {i} sin imagen ({im['commons']}); va un fondo liso", flush=True)
                sh("ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "color=c=0x0b1a2a:s=1080x1920", "-frames:v", "1", destino)
                continue
            ii = pag["imageinfo"][0]
            meta = ii.get("extmetadata", {})
            limpio = lambda k: re.sub(r"<[^>]+>", "", meta.get(k, {}).get("value", "")).strip()
            url, autor, lic = ii.get("thumburl") or ii["url"], limpio("Artist") or "desconocido", limpio("LicenseShortName") or "?"
            if re.search(r"\bNC\b|\bND\b", lic):
                print(f"AVISO imagen: {titulo} tiene licencia {lic} (no vale para un canal monetizado); va un fondo liso", flush=True)
                sh("ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "color=c=0x0b1a2a:s=1080x1920", "-frames:v", "1", destino)
                continue
            creditos.append(f"| {i} | [{titulo[5:]}]({ii.get('descriptionurl', '')}) | {autor} | {lic} |")
        elif im.get("url"):
            url = im["url"]
            creditos.append(f"| {i} | {url} | {im.get('autor', '?')} | {im.get('licencia', '?')} |")
        else:
            sh("cp", c / "img" / im["archivo"], destino)
            creditos.append(f"| {i} | {im['archivo']} | {im.get('autor', '?')} | {im.get('licencia', '?')} |")
            continue
        bruto = None
        for intento in range(4):   # upload.wikimedia.org también responde 429 si se va deprisa
            try:
                with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
                    bruto = r.read()
                break
            except Exception as err:
                print(f"AVISO imagen: descarga fallida de {url[:90]} ({err})", flush=True)
                time.sleep(10 * (intento + 1) if "429" in str(err) else 2)
        if bruto is None:
            print(f"AVISO imagen: escena {i} sin imagen; va un fondo liso", flush=True)
            sh("ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "color=c=0x0b1a2a:s=1080x1920", "-frames:v", "1", destino)
            creditos.pop()
            continue
        time.sleep(0.5)
        tmp = destino.with_suffix(".orig")
        tmp.write_bytes(bruto)
        # siempre a JPEG de como mucho 1920 px de lado (Remotion carga más rápido y evita formatos raros)
        sh("ffmpeg", "-v", "error", "-y", "-i", tmp, "-vf", "scale='min(1920,iw)':-2", "-q:v", "3", destino)
        tmp.unlink()
    (c / "imagenes.md").write_text("\n".join(creditos) + "\n", encoding="utf-8")


def clips(g, c, pub, horizontal):
    """Descarga y recorta los clips de vídeo de las escenas (campo «clip») a remotion/public/<id>/clips/clip<n>.mp4.

    - "commons": "File:Nombre.webm"           -> Wikimedia Commons (vídeos de archivo libres: NARA, NASA, noticiarios antiguos)
    - "archive": "identificador", "archivo"   -> Internet Archive (solo dominio público o CC sin NC/ND)
    - "pexels": "consulta"                    -> Pexels (necesita el secreto PEXELS_API_KEY; licencia Pexels, uso comercial)
    - "pixabay": "consulta"                   -> Pixabay (necesita el secreto PIXABAY_API_KEY; licencia Pixabay)
    - "url": "https://…" o "archivo": "x.mp4" (videos/<carpeta>/clips/)
    "desde" (segundos) elige el punto de arranque. Si no hay clip, la escena se queda con un fondo oscuro y un AVISO.
    """
    import os, time, urllib.parse, urllib.request
    escenas = [(i, e["clip"]) for i, e in enumerate(g["escenas"]) if e.get("clip")]
    if not escenas:
        return
    (pub / "clips").mkdir(parents=True, exist_ok=True)
    lineas = ["", "# Clips de vídeo", "", "| Escena | Clip | Autor | Licencia |", "|---|---|---|---|"]
    orient = "landscape" if horizontal else "portrait"

    def js(url, cab=None):
        with urllib.request.urlopen(urllib.request.Request(url, headers={**UA, **(cab or {})}), timeout=60) as r:
            return json.load(r)

    for i, cl in escenas:
        destino = pub / "clips" / f"clip{i}.mp4"
        url = autor = lic = fuente = None
        try:
            if cl.get("catalogo"):   # clip del catálogo masivo (docs/catalogo/videos_*.json)
                for f in sorted((RAIZ / "docs" / "catalogo").glob("videos_*.json")):
                    e = json.loads(f.read_text(encoding="utf-8")).get(cl["catalogo"])
                    if e:
                        cl = {**cl, "commons": e["archivo"]}
                        break
                else:
                    raise RuntimeError(f"«{cl['catalogo']}» no está en el catálogo de vídeos")
            if cl.get("commons"):
                t = cl["commons"] if cl["commons"].startswith("File:") else "File:" + cl["commons"]
                d = js("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
                    {"action": "query", "titles": t, "prop": "imageinfo", "iiprop": "url|extmetadata", "format": "json", "redirects": "1"}))
                ii = next(iter(d["query"]["pages"].values()))["imageinfo"][0]
                meta = ii.get("extmetadata", {})
                limpio = lambda k: re.sub(r"<[^>]+>", "", meta.get(k, {}).get("value", "")).strip()
                url, autor, lic, fuente = ii["url"], limpio("Artist") or "desconocido", limpio("LicenseShortName") or "?", ii.get("descriptionurl", t)
            elif cl.get("archive"):
                m = js(f"https://archive.org/metadata/{cl['archive']}")
                lic = m.get("metadata", {}).get("licenseurl", "") or "dominio público (según Internet Archive)"
                autor = m.get("metadata", {}).get("creator", "Internet Archive")
                url, fuente = f"https://archive.org/download/{cl['archive']}/{urllib.parse.quote(cl['archivo'])}", f"https://archive.org/details/{cl['archive']}"
            elif cl.get("pexels"):
                clave = os.environ.get("PEXELS_API_KEY")
                if not clave:
                    raise RuntimeError("falta el secreto PEXELS_API_KEY")
                d = js("https://api.pexels.com/videos/search?" + urllib.parse.urlencode({"query": cl["pexels"], "orientation": orient, "per_page": 8}),
                       {"Authorization": clave})
                v = d["videos"][cl.get("n", 0)]
                f = sorted([x for x in v["video_files"] if x.get("width")], key=lambda x: abs((x["height"] if not horizontal else x["width"]) - 1920))[0]
                url, autor, lic, fuente = f["link"], v["user"]["name"] + " (Pexels)", "Licencia de Pexels", v["url"]
            elif cl.get("pixabay"):
                clave = os.environ.get("PIXABAY_API_KEY")
                if not clave:
                    raise RuntimeError("falta el secreto PIXABAY_API_KEY")
                d = js("https://pixabay.com/api/videos/?" + urllib.parse.urlencode({"key": clave, "q": cl["pixabay"][:100], "per_page": 8, "safesearch": "true"}))
                v = d["hits"][cl.get("n", 0)]
                vs = v["videos"]
                url = (vs.get("large") or {}).get("url") or vs["medium"]["url"]
                autor, lic, fuente = v.get("user", "?") + " (Pixabay)", "Licencia de Pixabay", v.get("pageURL", "")
            elif cl.get("url"):
                url, autor, lic, fuente = cl["url"], cl.get("autor", "?"), cl.get("licencia", "?"), cl["url"]
            if lic and re.search(r"\bNC\b|\bND\b|/by-nc|/by-nd|-nc-|-nd-", lic, re.I):
                raise RuntimeError(f"licencia {lic} (no vale para un canal monetizado)")
            tmp = pub / "clips" / f"clip{i}.orig"
            if cl.get("archivo") and not cl.get("archive"):
                sh("cp", c / "clips" / cl["archivo"], tmp)
                autor, lic, fuente = cl.get("autor", "?"), cl.get("licencia", "?"), cl["archivo"]
            else:
                with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=300) as r:
                    tmp.write_bytes(r.read())
            esc = "scale=-2:1920,crop=1080:1920" if not horizontal else "scale=1920:-2,crop=1920:1080"
            sh("ffmpeg", "-v", "error", "-y", "-ss", str(cl.get("desde", 0)), "-stream_loop", "-1", "-i", tmp, "-t", "14", "-an",
               "-vf", f"{esc},fps=30", "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p", destino)
            tmp.unlink()
            lineas.append(f"| {i} | {fuente} | {autor} | {lic} |")
        except Exception as err:
            print(f"AVISO clip: escena {i} sin vídeo ({err}); va un fondo oscuro", flush=True)
            sh("ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"color=c=0x0b1a2a:s={'1920x1080' if horizontal else '1080x1920'}:d=14:r=30",
               "-c:v", "libx264", "-pix_fmt", "yuv420p", destino)
        time.sleep(0.5)
    with open(c / "imagenes.md", "a", encoding="utf-8") as f:
        f.write("\n".join(lineas) + "\n")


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
    imagenes(g, c, pub)
    clips(g, c, pub, g.get("formato") == "largo")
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
        tiempos = [tot * k / 13 for k in range(1, 13)]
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
