#!/usr/bin/env python3
"""Qué vídeos del nicho (política, historia y geopolítica en español) tienen más vistas.

    python scripts/nicho.py            # lo ejecuta GitHub Actions (workflow «Nicho»)

Lee docs/nicho-consultas.json, busca con la YouTube Data API (región ES, idioma es, último año, por número de
vistas), añade los suscriptores de cada canal y escribe investigacion/nicho-top.md y investigacion/nicho-top.json.
La columna «× subs» (vistas / suscriptores del canal) señala los vídeos que rompieron fuera de su público: son los
que más enseñan sobre formato, tema y título.
"""
import datetime as dt, json, os, re, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(__file__))
from subir_youtube import credenciales
from googleapiclient.discovery import build

RAIZ = Path(__file__).resolve().parent.parent
cfg = json.loads((RAIZ / "docs/nicho-consultas.json").read_text(encoding="utf-8"))
yt = build("youtube", "v3", credentials=credenciales(), cache_discovery=False)
desde = (dt.datetime.utcnow() - dt.timedelta(days=cfg.get("desde_dias", 365))).strftime("%Y-%m-%dT00:00:00Z")


def dur(iso):
    m = re.match(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso or "")
    d, h, mi, s = (int(x or 0) for x in m.groups()) if m else (0, 0, 0, 0)
    return d * 86400 + h * 3600 + mi * 60 + s


vistos = {}
for tipo, lista, duracion in (("short", cfg.get("shorts", []), "short"), ("largo", cfg.get("largos", []), "medium")):
    for q in lista:
        try:
            r = yt.search().list(part="id", q=q, type="video", order="viewCount", regionCode="ES", relevanceLanguage="es",
                                 publishedAfter=desde, videoDuration=duracion, maxResults=25).execute()
        except Exception as e:
            print(f"AVISO búsqueda «{q}»: {e}", flush=True); continue
        for it in r.get("items", []):
            vistos.setdefault(it["id"]["videoId"], {"consultas": set(), "tipo": tipo})["consultas"].add(q)
        print(f"· {q}: {len(r.get('items', []))}", flush=True)

ids = list(vistos)
videos = []
for k in range(0, len(ids), 50):
    r = yt.videos().list(part="snippet,statistics,contentDetails", id=",".join(ids[k:k + 50])).execute()
    for v in r["items"]:
        sn, st = v["snippet"], v["statistics"]
        lang = (sn.get("defaultAudioLanguage") or sn.get("defaultLanguage") or "es")[:2]
        # fuera: otros idiomas, directos y categorías que no son del nicho (música, deportes, juegos, humor)
        if lang not in ("es", "") or sn.get("liveBroadcastContent") != "none" or dur(v["contentDetails"]["duration"]) == 0 \
                or sn.get("categoryId") in ("10", "17", "20", "23", "1", "2"):
            continue
        videos.append({"id": v["id"], "titulo": sn["title"], "canal": sn["channelTitle"], "canal_id": sn["channelId"],
                       "fecha": sn["publishedAt"][:10], "segundos": dur(v["contentDetails"]["duration"]),
                       "vistas": int(st.get("viewCount", 0)), "likes": int(st.get("likeCount", 0)),
                       "comentarios": int(st.get("commentCount", 0)), "tipo": vistos[v["id"]]["tipo"],
                       "consultas": sorted(vistos[v["id"]]["consultas"]), "etiquetas": sn.get("tags", [])[:12],
                       "descripcion": sn.get("description", "")[:300]})
canales = list({v["canal_id"] for v in videos})
subs = {}
for k in range(0, len(canales), 50):
    r = yt.channels().list(part="statistics", id=",".join(canales[k:k + 50])).execute()
    for c in r["items"]:
        subs[c["id"]] = int(c["statistics"].get("subscriberCount", 0) or 0)
for v in videos:
    v["subs"] = subs.get(v["canal_id"], 0)
    v["x_subs"] = round(v["vistas"] / max(1, v["subs"]), 2)

(RAIZ / "investigacion").mkdir(exist_ok=True)
(RAIZ / "investigacion/nicho-top.json").write_text(json.dumps(sorted(videos, key=lambda v: -v["vistas"]), ensure_ascii=False, indent=1), encoding="utf-8")
L = [f"# Nicho: vídeos con más vistas en España ({dt.date.today()})", "",
     f"Búsquedas de docs/nicho-consultas.json, región ES, idioma es, publicados desde {desde[:10]}, ordenados por vistas. "
     "«× subs» = vistas / suscriptores del canal (más de 1 = el vídeo salió de su público).", ""]
for tipo, nombre in (("short", "Shorts (menos de 4 min)"), ("largo", "Vídeos de 4 a 20 min")):
    vs = [v for v in videos if v["tipo"] == tipo]
    for orden, tit in ((lambda v: -v["vistas"], "más vistos"), (lambda v: -v["x_subs"], "que más rompieron fuera de su público (≥ 10.000 vistas)")):
        L += [f"## {nombre}: {tit}", "", "| Vistas | × subs | Dur. | Fecha | Canal (subs) | Título | Búsqueda |", "|---:|---:|---:|---|---|---|---|"]
        sel = sorted([v for v in vs if tit.startswith("más") or v["vistas"] >= 10000], key=orden)[:40]
        for v in sel:
            t = v["titulo"].replace("|", "/")
            L.append(f"| {v['vistas']:,} | {v['x_subs']} | {v['segundos']} s | {v['fecha']} | {v['canal']} ({v['subs']:,}) | "
                     f"[{t}](https://youtu.be/{v['id']}) | {', '.join(v['consultas'])[:40]} |")
        L.append("")
(RAIZ / "investigacion/nicho-top.md").write_text("\n".join(L) + "\n", encoding="utf-8")
print(f"Listo: {len(videos)} vídeos, {len(canales)} canales")
