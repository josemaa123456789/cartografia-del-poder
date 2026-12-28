#!/usr/bin/env python3
"""Compara nichos de todo YouTube (no solo el del canal) con la YouTube Data API.

    python scripts/nicho_global.py     # lo ejecuta GitHub Actions (workflow «Nicho global»)

Lee docs/nicho-global.json. Por cada búsqueda guarda los vídeos con más vistas del periodo y después mira los canales
que salen: fecha de creación, suscriptores y las últimas 50 subidas (mediana de vistas, duración, etiqueta de contenido
sintético). La mediana evita juzgar un canal por un único éxito; la fecha de creación separa lo que un canal nuevo ha
conseguido hace poco de lo que ya tenía ganado un canal antiguo. Escribe investigacion/global/<nombre>.json.
"""
import datetime as dt, json, os, re, statistics as stt, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(__file__))
from subir_youtube import credenciales
from googleapiclient.discovery import build

RAIZ = Path(__file__).resolve().parent.parent
cfg = json.loads((RAIZ / "docs/nicho-global.json").read_text(encoding="utf-8"))
yt = build("youtube", "v3", credentials=credenciales(), cache_discovery=False)
HOY = dt.datetime.now(dt.timezone.utc)
desde = (HOY - dt.timedelta(days=cfg["desde_dias"])).strftime("%Y-%m-%dT00:00:00Z")


def dur(iso):
    m = re.match(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso or "")
    d, h, mi, s = (int(x or 0) for x in m.groups()) if m else (0, 0, 0, 0)
    return d * 86400 + h * 3600 + mi * 60 + s


def ficha(v):
    sn, st = v["snippet"], v.get("statistics", {})
    return {"id": v["id"], "titulo": sn["title"], "canal": sn["channelTitle"], "canal_id": sn["channelId"],
            "fecha": sn["publishedAt"][:10], "seg": dur(v.get("contentDetails", {}).get("duration")),
            "vistas": int(st.get("viewCount", 0)), "likes": int(st.get("likeCount", 0)), "coment": int(st.get("commentCount", 0)),
            "idioma": (sn.get("defaultAudioLanguage") or sn.get("defaultLanguage") or "")[:2],
            "sintetico": v.get("status", {}).get("containsSyntheticMedia"), "infantil": v.get("status", {}).get("madeForKids"),
            "desc": sn.get("description", "")[:400], "directo": sn.get("liveBroadcastContent")}


def videos(ids):
    out = []
    for k in range(0, len(ids), 50):
        r = yt.videos().list(part="snippet,statistics,contentDetails,status", id=",".join(ids[k:k + 50])).execute()
        out += [ficha(v) for v in r["items"]]
    return out


# 1. Vídeos propios que sigan programados (no debe quedar ninguno durante el cambio de nicho)
mio = yt.channels().list(part="contentDetails", mine=True).execute()["items"][0]
ids, tok = [], None
while True:
    r = yt.playlistItems().list(part="contentDetails", playlistId=mio["contentDetails"]["relatedPlaylists"]["uploads"], maxResults=50, pageToken=tok).execute()
    ids += [i["contentDetails"]["videoId"] for i in r["items"]]
    tok = r.get("nextPageToken")
    if not tok: break
for k in range(0, len(ids), 50):
    for v in yt.videos().list(part="snippet,status", id=",".join(ids[k:k + 50])).execute()["items"]:
        if v["status"].get("publishAt"): print(f"PROGRAMADO {v['id']} {v['status']['publishAt']} {v['snippet']['title']}", flush=True)
print(f"Propios revisados: {len(ids)}", flush=True)

# 2. Búsquedas
res = {}
for c in cfg["consultas"]:
    try:
        p = dict(part="id", q=c["q"], type="video", order="viewCount", publishedAfter=desde, videoDuration=c["dur"], maxResults=50)
        if c.get("idioma"): p["relevanceLanguage"] = c["idioma"]
        if c.get("region"): p["regionCode"] = c["region"]
        r = yt.search().list(**p).execute()
        res[f"{c['nicho']} | {c['q']} | {c['dur']}"] = [i["id"]["videoId"] for i in r.get("items", [])]
        print(f"· {c['q']}: {len(r.get('items', []))}", flush=True)
    except Exception as e:
        print(f"AVISO «{c['q']}»: {str(e)[:300]}", flush=True)
        if "quota" in str(e).lower(): break
todos = {v["id"]: v for v in videos(list({i for l in res.values() for i in l}))}

# 3. Canales: los que salen en las búsquedas más los nombrados a mano
canal_ids = []
for v in sorted(todos.values(), key=lambda v: -v["vistas"]):
    if v["canal_id"] not in canal_ids: canal_ids.append(v["canal_id"])
for h in cfg.get("canales", []):
    try:
        for i in yt.channels().list(part="id", forHandle=h).execute().get("items", []):
            if i["id"] not in canal_ids: canal_ids.append(i["id"])
    except Exception as e: print(f"AVISO canal {h}: {str(e)[:120]}")
canales = {}
for k in range(0, len(canal_ids), 50):
    for c in yt.channels().list(part="snippet,statistics,contentDetails", id=",".join(canal_ids[k:k + 50])).execute().get("items", []):
        st = c["statistics"]
        canales[c["id"]] = {"nombre": c["snippet"]["title"], "handle": c["snippet"].get("customUrl"), "creado": c["snippet"]["publishedAt"][:10],
                            "pais": c["snippet"].get("country"), "subs": int(st.get("subscriberCount", 0) or 0), "vistas": int(st.get("viewCount", 0)),
                            "n": int(st.get("videoCount", 0)), "desc": c["snippet"].get("description", "")[:400],
                            "uploads": c["contentDetails"]["relatedPlaylists"].get("uploads")}
nuevos = (HOY - dt.timedelta(days=cfg.get("canal_nuevo_dias", 540))).strftime("%Y-%m-%d")
manual = set(canal_ids[-len(cfg.get("canales", [])) or len(canal_ids):])
elegidos = [i for i, c in canales.items() if c["creado"] >= nuevos or i in manual]
print(f"Canales: {len(canales)}, nuevos o nombrados: {len(elegidos)}", flush=True)
for i in elegidos[:cfg.get("max_canales", 400)]:
    c = canales[i]
    try:
        r = yt.playlistItems().list(part="contentDetails", playlistId=c["uploads"], maxResults=50).execute()
        vs = videos([x["contentDetails"]["videoId"] for x in r["items"]])
    except Exception as e:
        print(f"AVISO subidas {c['nombre']}: {str(e)[:120]}", flush=True); continue
    if not vs: continue
    asentados = [v for v in vs if v["fecha"] <= (HOY - dt.timedelta(days=5)).strftime("%Y-%m-%d")] or vs
    largos = [v for v in asentados if v["seg"] > 180]; cortos = [v for v in asentados if v["seg"] <= 180]
    c.update(primera=min(v["fecha"] for v in vs), ultima=max(v["fecha"] for v in vs), n_largos=len(largos), n_cortos=len(cortos),
             med_largos=int(stt.median([v["vistas"] for v in largos])) if largos else None,
             med_cortos=int(stt.median([v["vistas"] for v in cortos])) if cortos else None,
             dur_largos=int(stt.median([v["seg"] for v in largos])) if largos else None,
             sinteticos=sum(bool(v["sintetico"]) for v in vs), top=[[v["vistas"], v["seg"], v["titulo"]] for v in sorted(vs, key=lambda v: -v["vistas"])[:6]])
d = RAIZ / "investigacion/global"; d.mkdir(parents=True, exist_ok=True)
(d / f"{cfg['nombre']}.json").write_text(json.dumps({"fecha": str(HOY.date()), "desde": desde, "busquedas": res, "videos": todos, "canales": canales}, ensure_ascii=False, indent=0), encoding="utf-8")
print(f"Listo: {len(todos)} vídeos, {len(canales)} canales")
