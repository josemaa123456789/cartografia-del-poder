#!/usr/bin/env python3
"""Cambia la visibilidad de un vídeo del canal: python scripts/estado_video.py <id> public|unlisted|private"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from subir_youtube import credenciales
from googleapiclient.discovery import build

vid, estado = sys.argv[1], sys.argv[2]
yt = build("youtube", "v3", credentials=credenciales(), cache_discovery=False)
actual = yt.videos().list(part="status", id=vid).execute()["items"][0]["status"]
actual["privacyStatus"] = estado
actual.pop("publishAt", None)
r = yt.videos().update(part="status", body={"id": vid, "status": actual}).execute()
print(f"Estado pedido: {estado} · estado devuelto: {r['status']['privacyStatus']}")
