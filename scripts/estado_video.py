#!/usr/bin/env python3
"""Cambia la visibilidad de un vídeo del canal.

    python scripts/estado_video.py <id> public|unlisted|private [HH:MM | AAAA-MM-DD HH:MM]

Con public y una hora (de Madrid), el vídeo queda programado: privado hasta esa hora
de hoy y entonces YouTube lo hace público. Si esa hora ya ha pasado, se publica ya.
"""
import os, sys, datetime as dt
from zoneinfo import ZoneInfo
sys.path.insert(0, os.path.dirname(__file__))
from subir_youtube import credenciales
from googleapiclient.discovery import build

vid, estado = sys.argv[1], sys.argv[2]
hora = sys.argv[3].strip() if len(sys.argv) > 3 else ""
yt = build("youtube", "v3", credentials=credenciales(), cache_discovery=False)
actual = yt.videos().list(part="status", id=vid).execute()["items"][0]["status"]
antes = actual.pop("publishAt", None)
print(f"Antes: {actual.get('privacyStatus')}{' · programado ' + antes if antes else ''}")
actual["privacyStatus"] = estado
if estado != "public" and antes:
    actual["publishAt"] = None  # quita la publicación programada

if estado == "public" and hora:
    madrid = ZoneInfo("Europe/Madrid")
    ahora = dt.datetime.now(madrid)
    if " " in hora or "T" in hora:  # «AAAA-MM-DD HH:MM»: otro día
        cuando = dt.datetime.fromisoformat(hora.replace(" ", "T")).replace(tzinfo=madrid)
    else:
        h, m = (int(x) for x in hora.split(":"))
        cuando = ahora.replace(hour=h, minute=m, second=0, microsecond=0)
    if cuando > ahora + dt.timedelta(minutes=5):
        actual["privacyStatus"] = "private"
        actual["publishAt"] = cuando.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        print(f"Programado para {hora} (Madrid).")
    else:
        print(f"Las {hora} ya han pasado: se publica ahora.")

r = yt.videos().update(part="status", body={"id": vid, "status": actual}).execute()
print(f"Estado pedido: {estado} · estado devuelto: {r['status']['privacyStatus']}"
      f"{' · se publica ' + r['status']['publishAt'] if r['status'].get('publishAt') else ''}")
