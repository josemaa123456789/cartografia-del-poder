#!/usr/bin/env python3
"""Estadísticas del canal y progreso hacia la monetización (lo ejecuta GitHub Actions).

    python scripts/estadisticas_canal.py

Suscriptores y vistas totales: YouTube Data API (permiso que ya tiene el token).
Horas de visualización y vistas de Shorts: YouTube Analytics API, que necesita el
permiso yt-analytics.readonly; si el token no lo tiene, se dice y no se inventa nada.
"""
import os, sys, datetime as dt
sys.path.insert(0, os.path.dirname(__file__))
from subir_youtube import credenciales
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

HOY = dt.date.today()
yt = build("youtube", "v3", credentials=credenciales(), cache_discovery=False)
c = yt.channels().list(part="statistics,snippet,contentDetails", mine=True).execute()["items"][0]
s = c["statistics"]
subs = int(s.get("subscriberCount", 0))
print(f"Canal: {c['snippet']['title']} · {HOY}")
print(f"Canal: suscriptores {subs}{' (oculto)' if s.get('hiddenSubscriberCount') else ''} · vídeos {s.get('videoCount')} · vistas totales {s.get('viewCount')}")

# Vistas por vídeo (Data API): qué temas funcionan mejor
subidas = c.get("contentDetails", {}).get("relatedPlaylists", {}).get("uploads")
if subidas:
    ids, tok = [], None
    while True:
        r = yt.playlistItems().list(part="contentDetails", playlistId=subidas, maxResults=50, pageToken=tok).execute()
        ids += [i["contentDetails"]["videoId"] for i in r["items"]]
        tok = r.get("nextPageToken")
        if not tok: break
    filas = []
    for k in range(0, len(ids), 50):
        r = yt.videos().list(part="snippet,statistics,status,contentDetails", id=",".join(ids[k:k+50])).execute()
        for v in r["items"]:
            if v["status"]["privacyStatus"] != "public": continue
            st = v["statistics"]
            filas.append((int(st.get("viewCount", 0)), int(st.get("likeCount", 0)), int(st.get("commentCount", 0)),
                          v["snippet"]["publishedAt"][:10], v["contentDetails"]["duration"], v["snippet"]["title"][:70]))
    for f in sorted(filas, reverse=True):
        print(f"Canal: vídeo · {f[0]} vistas · {f[1]} me gusta · {f[2]} coment. · {f[3]} · {f[4]} · {f[5]}")

horas = shorts = None
try:
    an_cred = Credentials(token=None, refresh_token=os.environ["YT_REFRESH_TOKEN"],
                          client_id=os.environ["YT_CLIENT_ID"], client_secret=os.environ["YT_CLIENT_SECRET"],
                          token_uri="https://oauth2.googleapis.com/token",
                          scopes=["https://www.googleapis.com/auth/yt-analytics.readonly"])
    ya = build("youtubeAnalytics", "v2", credentials=an_cred, cache_discovery=False)
    def por_tipo(dias, metrica):
        r = ya.reports().query(ids="channel==MINE", startDate=str(HOY - dt.timedelta(days=dias)),
                               endDate=str(HOY), metrics=metrica, dimensions="creatorContentType").execute()
        return {fila[0]: fila[1] for fila in r.get("rows", [])}
    m = por_tipo(365, "estimatedMinutesWatched")
    horas = sum(v for k, v in m.items() if k != "SHORTS") / 60
    shorts = por_tipo(90, "views").get("SHORTS", 0)
    print(f"Canal: horas de vídeos (no Shorts) en 365 días ≈ {horas:,.1f} · vistas de Shorts en 90 días {shorts:,}")
except Exception as e:
    print(f"Canal: horas y vistas de Shorts no disponibles ({type(e).__name__}): el token no tiene el permiso "
          "yt-analytics.readonly; hay que volver a autorizar la cuenta añadiéndolo.")

def falta(meta, actual):
    return "cumplido" if actual >= meta else f"faltan {meta - actual:,.0f}"
print(f"Monetización: suscriptores {subs}/1.000 ({falta(1000, subs)}) · nivel fans {subs}/500 ({falta(500, subs)})")
if horas is not None:
    print(f"Monetización: horas {horas:,.0f}/4.000 ({falta(4000, horas)}) · vistas de Shorts {shorts:,}/10.000.000 ({falta(10_000_000, shorts)})")
    print(f"Monetización (si se aplican los requisitos de feb. 2027): horas {horas:,.0f}/8.000 · Shorts {shorts:,}/20.000.000")
print("Monetización: cifras aproximadas; YouTube cuenta solo horas y vistas públicas válidas (ver YouTube Studio > Ganar dinero).")
