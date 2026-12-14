#!/usr/bin/env python3
"""Vuelve a autorizar la cuenta de YouTube del canal (se ejecuta en el ordenador del propietario).

    pip install google-auth-oauthlib
    python scripts/autorizar_youtube.py cliente.json

cliente.json es el cliente OAuth del proyecto de Google Cloud (el mismo de YT_CLIENT_ID),
descargado desde Google Cloud Console > APIs y servicios > Credenciales.

Abre el navegador, se inicia sesión con la cuenta del canal y se aceptan los permisos:
subir vídeos, gestionar el canal y leer YouTube Analytics. Al terminar imprime un
token nuevo: hay que pegarlo en el secreto YT_REFRESH_TOKEN del repositorio.
"""
import sys
from google_auth_oauthlib.flow import InstalledAppFlow

PERMISOS = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
]

if len(sys.argv) != 2:
    sys.exit(__doc__)
flujo = InstalledAppFlow.from_client_secrets_file(sys.argv[1], PERMISOS)
cred = flujo.run_local_server(port=0, prompt="consent", access_type="offline")
print("\nToken nuevo (pégalo en el secreto YT_REFRESH_TOKEN):\n")
print(cred.refresh_token)
