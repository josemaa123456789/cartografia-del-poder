#!/usr/bin/env python3
"""Borra vídeos PRIVADOS del canal (versiones descartadas).

    python scripts/borrar_video.py "<texto del título>" <id> [<id> ...] [--borrar]

Sin --borrar solo comprueba. Con --borrar elimina cada vídeo solo si está en privado y su
título contiene el texto indicado; si alguno no cumple, no borra ninguno.
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from subir_youtube import credenciales
from googleapiclient.discovery import build

args = [a for a in sys.argv[1:] if a != "--borrar"]
borrar = "--borrar" in sys.argv
titulo, ids = args[0], args[1:]
yt = build("youtube", "v3", credentials=credenciales(), cache_discovery=False)
items = {i["id"]: i for i in yt.videos().list(part="status,snippet", id=",".join(ids)).execute().get("items", [])}
ok = True
for v in ids:
    i = items.get(v)
    if not i:
        print(f"{v}: no existe o no es de este canal"); ok = False; continue
    est, tit = i["status"]["privacyStatus"], i["snippet"]["title"]
    bien = est == "private" and titulo.lower() in tit.lower()
    print(f"{v}: {est} · «{tit}» · {'cumple' if bien else 'NO CUMPLE'}")
    ok &= bien
if not ok:
    sys.exit("No se borra nada: algún vídeo no está en privado o no coincide el título.")
if borrar:
    for v in ids:
        yt.videos().delete(id=v).execute()
        print(f"{v}: borrado")
