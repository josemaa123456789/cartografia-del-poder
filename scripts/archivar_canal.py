#!/usr/bin/env python3
"""Pone en privado los vídeos públicos publicados antes de una fecha (no borra nada) y apunta cuáles eran.

    python scripts/archivar_canal.py AAAA-MM-DD

La lista queda en investigacion/archivo-canal.json: para recuperar uno, estado-video.yml con «public».
"""
import json, os, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(__file__))
from subir_youtube import credenciales
from googleapiclient.discovery import build
hasta = sys.argv[1]
ruta = Path(__file__).resolve().parent.parent / "investigacion/archivo-canal.json"
reg = json.loads(ruta.read_text(encoding="utf-8")) if ruta.exists() else {}
yt = build("youtube", "v3", credentials=credenciales(), cache_discovery=False)
sub = yt.channels().list(part="contentDetails", mine=True).execute()["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
ids, tok = [], None
while True:
    r = yt.playlistItems().list(part="contentDetails", playlistId=sub, maxResults=50, pageToken=tok).execute()
    ids += [i["contentDetails"]["videoId"] for i in r["items"]]; tok = r.get("nextPageToken")
    if not tok: break
ok = mal = 0
for k in range(0, len(ids), 50):
    for v in yt.videos().list(part="snippet,status,statistics", id=",".join(ids[k:k + 50])).execute()["items"]:
        if v["status"]["privacyStatus"] != "public" or v["snippet"]["publishedAt"][:10] >= hasta: continue
        reg[v["id"]] = {"titulo": v["snippet"]["title"], "publicado": v["snippet"]["publishedAt"], "vistas": int(v["statistics"].get("viewCount", 0))}
        try:
            st = v["status"]; st["privacyStatus"] = "private"
            yt.videos().update(part="status", body={"id": v["id"], "status": st}).execute(); ok += 1
        except Exception as e:
            mal += 1; print("AVISO", v["id"], str(e)[:160], flush=True)
ruta.write_text(json.dumps(reg, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"En privado ahora: {ok} · fallidos: {mal} · apuntados: {len(reg)}")
