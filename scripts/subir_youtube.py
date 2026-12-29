#!/usr/bin/env python3
"""Sube un vídeo de Cartografía del Poder a YouTube.

Uso (lo ejecuta GitHub Actions):
    python scripts/subir_youtube.py videos/<carpeta> ruta/al/video.mp4 [ruta/miniatura.png]

Lee los metadatos de videos/<carpeta>/publicacion.json y las credenciales de las
variables de entorno YT_CLIENT_ID, YT_CLIENT_SECRET y YT_REFRESH_TOKEN (secretos
del repositorio; nunca se escriben en ningún archivo).
"""
import json, os, sys
from datetime import datetime, timedelta, timezone

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload


def credenciales():
    c = Credentials(
        token=None,
        refresh_token=os.environ["YT_REFRESH_TOKEN"],
        client_id=os.environ["YT_CLIENT_ID"],
        client_secret=os.environ["YT_CLIENT_SECRET"],
        token_uri="https://oauth2.googleapis.com/token",
        scopes=["https://www.googleapis.com/auth/youtube.upload",
                "https://www.googleapis.com/auth/youtube"],
    )
    return c


def capitulos(carpeta):
    """Marcas de tiempo de los capítulos (escenas con "capitulo") a partir de palabras.json."""
    g = json.load(open(os.path.join(carpeta, "guion.json"), encoding="utf-8"))
    p = json.load(open(os.path.join(carpeta, "palabras.json"), encoding="utf-8"))
    idx, out = 0, ["0:00 Introducción"]
    for e in g["escenas"]:
        if e.get("capitulo"):
            t = p[min(idx, len(p) - 1)]["s"] + 0.5
            out.append(f"{int(t // 60)}:{int(t % 60):02d} {e['capitulo']}")
        idx += len(e["texto"].split())
    return "\n".join(out)


def id_lista(yt, nombre):
    """ID de la lista de reproducción del canal con ese título; si no existe, la crea (pública)."""
    tok = None
    while True:
        r = yt.playlists().list(part="snippet", mine=True, maxResults=50, pageToken=tok).execute()
        for p in r.get("items", []):
            if p["snippet"]["title"].strip().lower() == nombre.strip().lower():
                return p["id"]
        tok = r.get("nextPageToken")
        if not tok:
            break
    p = yt.playlists().insert(part="snippet,status", body={
        "snippet": {"title": nombre, "defaultLanguage": "es",
                    "description": f"{nombre}: la serie de Cartografía del Poder. Mapas y datos verificados, con fuentes."},
        "status": {"privacyStatus": "public"}}).execute()
    print(f"Lista creada: {nombre}")
    return p["id"]


def main(carpeta, video, miniatura=None):
    meta = json.load(open(os.path.join(carpeta, "publicacion.json"), encoding="utf-8"))
    if "{CAPITULOS}" in meta.get("descripcion", ""):
        meta["descripcion"] = meta["descripcion"].replace("{CAPITULOS}", capitulos(carpeta))
    yt = build("youtube", "v3", credentials=credenciales(), cache_discovery=False)

    estado = {
        "privacyStatus": "private",
        "selfDeclaredMadeForKids": False,
        "containsSyntheticMedia": True,   # etiqueta de contenido hecho con IA
    }
    horas = meta.get("publicar_en_horas")
    if meta.get("publicar_el"):  # "AAAA-MM-DDTHH:MM", hora de Madrid
        from zoneinfo import ZoneInfo
        cuando = datetime.fromisoformat(meta["publicar_el"]).replace(tzinfo=ZoneInfo("Europe/Madrid"))
        if cuando > datetime.now(timezone.utc) + timedelta(minutes=20):
            estado["publishAt"] = cuando.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    elif horas:  # programado: privado hasta la hora indicada
        cuando = datetime.now(timezone.utc) + timedelta(hours=float(horas))
        estado["publishAt"] = cuando.strftime("%Y-%m-%dT%H:%M:%SZ")

    cuerpo = {
        "snippet": {
            "title": meta["titulo"][:100],
            "description": meta["descripcion"][:5000],
            "tags": meta.get("etiquetas", []),
            "categoryId": str(meta.get("categoria", 27)),  # 27 = Educación
            "defaultLanguage": meta.get("idioma", "es"),
            "defaultAudioLanguage": meta.get("idioma", "es"),
        },
        "status": estado,
    }
    media = MediaFileUpload(video, mimetype="video/mp4", chunksize=8 * 1024 * 1024, resumable=True)
    req = yt.videos().insert(part="snippet,status", body=cuerpo, media_body=media)
    resp = None
    while resp is None:
        prog, resp = req.next_chunk()
        if prog:
            print(f"Subido {int(prog.progress() * 100)} %")
    vid = resp["id"]
    print(f"Vídeo subido: https://youtu.be/{vid}  (estado: {resp['status']['privacyStatus']})")

    if miniatura and os.path.exists(miniatura) and meta.get("formato") != "short":
        try:
            yt.thumbnails().set(videoId=vid, media_body=MediaFileUpload(miniatura)).execute()
            print("Miniatura puesta.")
        except Exception as e:  # p. ej., canal sin verificar por teléfono
            print(f"Aviso: no se pudo poner la miniatura: {e}")

    lista = meta.get("lista_reproduccion")
    if lista and not lista.startswith("PL"):  # nombre de serie: se busca o se crea la lista
        try:
            lista = id_lista(yt, lista)
        except Exception as e:
            print(f"Aviso: no se pudo buscar o crear la lista «{lista}»: {e}")
            lista = None
    if lista:
        try:
            yt.playlistItems().insert(part="snippet", body={"snippet": {
                "playlistId": lista, "resourceId": {"kind": "youtube#video", "videoId": vid}}}).execute()
            print("Añadido a la lista de reproducción.")
        except Exception as e:
            print(f"Aviso: no se pudo añadir a la lista: {e}")

    with open(os.environ.get("GITHUB_STEP_SUMMARY", os.devnull), "a") as s:
        s.write(f"### Subido\n\nhttps://youtu.be/{vid} · {resp['status']['privacyStatus']}\n")


if __name__ == "__main__":
    main(*sys.argv[1:])
