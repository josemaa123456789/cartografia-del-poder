#!/usr/bin/env python3
"""Aplica docs/ollie-ajustes.json (titulos y miniaturas por ID) y enseña cómo van los últimos vídeos del canal."""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from subir_youtube import credenciales
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload
yt = build("youtube", "v3", credentials=credenciales(), cache_discovery=False)
a = json.load(open("docs/ollie-ajustes.json", encoding="utf-8"))
for vid, titulo in a.get("titulos", {}).items():
    s = yt.videos().list(part="snippet", id=vid).execute()["items"][0]["snippet"]
    if s["title"] != titulo:
        s["title"] = titulo
        yt.videos().update(part="snippet", body={"id": vid, "snippet": s}).execute()
        print("TITULO puesto", vid)
for vid, f in a.get("miniaturas", {}).items():
    try:
        yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(f)).execute(); print("MINIATURA puesta", vid)
    except Exception as e:
        print("MINIATURA fallo", vid, str(e)[-160:])
c = yt.channels().list(part="statistics,contentDetails", mine=True).execute()["items"][0]
print("CANAL", c["statistics"])
ids = [i["contentDetails"]["videoId"] for i in yt.playlistItems().list(part="contentDetails", playlistId=c["contentDetails"]["relatedPlaylists"]["uploads"], maxResults=12).execute()["items"]]
for v in yt.videos().list(part="snippet,status,statistics", id=",".join(ids)).execute()["items"]:
    print("VIDEO", v["id"], v["status"]["privacyStatus"], v["status"].get("publishAt", ""), v["statistics"].get("viewCount"), v["snippet"]["title"])
