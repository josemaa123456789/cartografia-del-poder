#!/bin/bash
# Entrega un vídeo producido: lo sube a una rama temporal, lanza la subida a YouTube,
# lo hace público, apunta el enlace en CALENDARIO.md y borra la rama.
# Uso: scripts/entregar.sh videos/<carpeta> [--prueba]
set -e
cd "$(dirname "$0")/.."
C=${1%/}; N=$(basename "$C"); RAMA="entrega/$N"
[ -f "$C/video.mp4" ] || { echo "Falta $C/video.mp4"; exit 1; }
TAM=$(stat -c %s "$C/video.mp4")
if [ "$TAM" -gt 95000000 ]; then
  echo "El vídeo pesa $((TAM/1000000)) MB: se recomprime para GitHub (<95 MB)"
  ffmpeg -v error -y -i "$C/video.mp4" -c:v libx264 -crf 26 -preset slow -c:a copy "$C/video_ligero.mp4" && mv "$C/video_ligero.mp4" "$C/video.mp4"
fi
ACTUAL=$(git rev-parse --abbrev-ref HEAD)
git stash -q -u 2>/dev/null || true
git checkout -q -B "$RAMA"
git stash pop -q 2>/dev/null || true
git add -f "$C/video.mp4" "$C"
git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -qm "Entrega: $N"
git push -q -f origin "$RAMA"
git rm -q --cached "$C/video.mp4"
git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -qm "Entrega: retirar el vídeo del índice" || true
git checkout -q "$ACTUAL"
git checkout -q "$RAMA" -- "$C" 2>/dev/null || true
git reset -q
if [ "$2" = "--prueba" ]; then
  scripts/despachar.sh subir-youtube.yml carpeta="$C" rama="$RAMA" prueba=si
  git push -q origin --delete "$RAMA"; git branch -q -D "$RAMA"; exit 0
fi
SALIDA=$(scripts/despachar.sh subir-youtube.yml carpeta="$C" rama="$RAMA")
echo "$SALIDA"
ID=$(echo "$SALIDA" | grep -o 'youtu.be/[A-Za-z0-9_-]*' | head -1 | cut -d/ -f2)
[ -n "$ID" ] || { echo "No se obtuvo el ID del vídeo"; exit 1; }
scripts/despachar.sh estado-video.yml video_id="$ID" estado=public
git push -q origin --delete "$RAMA" || true
git branch -q -D "$RAMA" || true
echo "PUBLICADO: https://youtu.be/$ID"
