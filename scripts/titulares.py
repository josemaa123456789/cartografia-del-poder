#!/usr/bin/env python3
"""Resumen de titulares de la semana para elegir temas.

    python3 scripts/titulares.py            -> investigacion/titulares/AAAA-MM-DD.md

Fuentes (gratuitas, sin clave):
- Google News España por secciones (titulares y enlaces de todos los medios, El País incluido).
- Google News filtrado por El País (solo titulares: su web bloquea la lectura automática).
- GDELT: noticias de medios españoles de los últimos 7 días.
"""
import datetime as dt, json, urllib.parse, urllib.request, xml.etree.ElementTree as ET
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
GN = "https://news.google.com/rss"
P = "hl=es&gl=ES&ceid=ES:es"
SECCIONES = {
    "España (política nacional)": f"{GN}/headlines/section/topic/NATION?{P}",
    "Internacional": f"{GN}/headlines/section/topic/WORLD?{P}",
    "Economía": f"{GN}/headlines/section/topic/BUSINESS?{P}",
    "Ciencia y tecnología": f"{GN}/headlines/section/topic/SCIENCE?{P}",
    "Salud": f"{GN}/headlines/section/topic/HEALTH?{P}",
    "El País (titulares)": f"{GN}/search?q=site%3Aelpais.com+when%3A7d&{P}",
}


def leer(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (lector de titulares)"})
    return urllib.request.urlopen(req, timeout=30).read()


def rss(url, n=25):
    raiz = ET.fromstring(leer(url))
    out = []
    for it in raiz.iter("item"):
        t = it.findtext("title") or ""
        f = it.findtext("source") or ""
        out.append((t, f, it.findtext("link") or "", it.findtext("pubDate") or ""))
        if len(out) >= n:
            break
    return out


def gdelt(n=40):
    q = urllib.parse.quote("sourcecountry:spain sourcelang:spanish")
    url = f"https://api.gdeltproject.org/api/v2/doc/doc?query={q}&mode=artlist&maxrecords={n}&format=json&timespan=7d&sort=hybridrel"
    try:
        datos = json.loads(leer(url))
        return [(a.get("title", ""), a.get("domain", ""), a.get("url", ""), a.get("seendate", "")) for a in datos.get("articles", [])]
    except Exception as e:
        return [(f"(GDELT no disponible: {e})", "", "", "")]


def main():
    hoy = dt.date.today().isoformat()
    lineas = [f"# Titulares de la semana · {hoy}", "",
              "Generado por `scripts/titulares.py`. Solo titulares y enlaces: cada dato que vaya a un vídeo se verifica en al menos dos fuentes.", ""]
    for nombre, url in SECCIONES.items():
        lineas += [f"## {nombre}", ""]
        try:
            for t, f, l, d in rss(url):
                lineas.append(f"- {t} — *{f}* · [enlace]({l})")
        except Exception as e:
            lineas.append(f"- (no disponible: {e})")
        lineas.append("")
    lineas += ["## GDELT · medios españoles, últimos 7 días", ""]
    for t, f, l, d in gdelt():
        lineas.append(f"- {t} — *{f}* · [enlace]({l})")
    destino = RAIZ / "investigacion" / "titulares" / f"{hoy}.md"
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text("\n".join(lineas) + "\n", encoding="utf-8")
    print(destino)


if __name__ == "__main__":
    main()
