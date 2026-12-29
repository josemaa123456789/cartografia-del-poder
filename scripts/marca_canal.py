#!/usr/bin/env python3
"""Sube el banner y actualiza la descripción y palabras clave del canal.
(La foto de perfil no se puede cambiar por la API: se sube a mano en YouTube Studio.)"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from subir_youtube import credenciales
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

MARCA = json.load(open("docs/marca-canal.json", encoding="utf-8"))

yt = build("youtube", "v3", credentials=credenciales(), cache_discovery=False)
r = yt.channelBanners().insert(media_body=MediaFileUpload(MARCA["cabecera"], mimetype="image/png")).execute()
canal = yt.channels().list(part="brandingSettings", mine=True).execute()["items"][0]
b = canal["brandingSettings"]
b.setdefault("channel", {})
b["channel"].update({"description": MARCA["descripcion"], "keywords": MARCA["claves"], "defaultLanguage": MARCA["idioma"], "country": "ES"})
b.setdefault("image", {})["bannerExternalUrl"] = r["url"]
yt.channels().update(part="brandingSettings", body={"id": canal["id"], "brandingSettings": b}).execute()
print("Banner, descripción y palabras clave actualizados.")
c = yt.channels().list(part="snippet,brandingSettings", mine=True).execute()["items"][0]
print("Título:", c["snippet"]["title"], "| usuario:", c["snippet"].get("customUrl"), "| idioma:", c["brandingSettings"]["channel"].get("defaultLanguage"))
print("Descripción:", c["snippet"]["description"][:120])
