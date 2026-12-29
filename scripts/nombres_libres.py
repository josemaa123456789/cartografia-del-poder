#!/usr/bin/env python3
"""Mira si un nombre de canal ya está cogido: alias exactos y canales con nombre parecido. Lee docs/nombres-canal.json."""
import json, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(__file__))
from subir_youtube import credenciales
from googleapiclient.discovery import build
yt = build("youtube", "v3", credentials=credenciales(), cache_discovery=False)
for nombre, alias in json.loads((Path(__file__).resolve().parent.parent / "docs/nombres-canal.json").read_text(encoding="utf-8")).items():
    for a in alias:
        r = yt.channels().list(part="snippet,statistics", forHandle=a).execute().get("items", [])
        print(f"@{a}:", f"OCUPADO {r[0]['snippet']['title']} subs {r[0]['statistics'].get('subscriberCount')} vídeos {r[0]['statistics'].get('videoCount')}" if r else "sin canal", flush=True)
    ids = [i["id"]["channelId"] for i in yt.search().list(part="id", q=nombre, type="channel", maxResults=10).execute()["items"]]
    for c in yt.channels().list(part="snippet,statistics", id=",".join(ids)).execute().get("items", []) if ids else []:
        print(f"   {nombre} ~ {c['snippet']['title']} {c['snippet'].get('customUrl')} subs {c['statistics'].get('subscriberCount')} vídeos {c['statistics'].get('videoCount')}", flush=True)
