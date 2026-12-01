#!/usr/bin/env python3
"""Sube el banner y actualiza la descripción y palabras clave del canal.
(La foto de perfil no se puede cambiar por la API: se sube a mano en YouTube Studio.)"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from subir_youtube import credenciales
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

DESCRIPCION = (
    "Geopolítica explicada con mapas y datos.\n\n"
    "Conflictos, alianzas, fronteras, rutas comerciales, estrechos y recursos: "
    "cada vídeo explica una pieza del tablero mundial con mapas animados y cifras verificadas.\n\n"
    "Canal producido con IA (guion, voz y montaje). Todas las fuentes se enlazan en la descripción de cada vídeo.\n\n"
    "Nuevo análisis cada semana."
)
CLAVES = 'geopolítica mapas "relaciones internacionales" "explicado con mapas" petróleo estrechos conflictos'

yt = build("youtube", "v3", credentials=credenciales(), cache_discovery=False)
r = yt.channelBanners().insert(media_body=MediaFileUpload("marca/banner.png", mimetype="image/png")).execute()
canal = yt.channels().list(part="brandingSettings", mine=True).execute()["items"][0]
b = canal["brandingSettings"]
b.setdefault("channel", {})
b["channel"].update({"description": DESCRIPCION, "keywords": CLAVES, "defaultLanguage": "es", "country": "ES"})
b.setdefault("image", {})["bannerExternalUrl"] = r["url"]
yt.channels().update(part="brandingSettings", body={"id": canal["id"], "brandingSettings": b}).execute()
print("Banner, descripción y palabras clave actualizados.")
