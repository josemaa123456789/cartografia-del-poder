---
name: nuevo-video
description: Produce un vídeo completo de Cartografía del Poder (tema, dossier, guion, verificación, render, revisión visual y metadatos) coordinando a los agentes cp-*. Úsala con "/nuevo-video <tema> [short|largo]" o cuando pidan el vídeo de la semana.
---
# Producir un vídeo de Cartografía del Poder

Argumentos: `<tema> [short|largo]` (por defecto, short). Sin tema, lo elige `cp-productor`.

1. `cp-productor`: abre la carpeta y la ficha.
2. `cp-investigador`: `dossier.md`.
3. `cp-guionista`: `guion.json`.
4. `cp-verificador`: si hay ✎ o ✖, vuelve al paso 3 (máximo dos vueltas; si no, bloqueo en la ficha).
5. `python3 pipeline/producir.py videos/<carpeta>/guion.json`.
6. `cp-visual`: revisa los fotogramas y repite el render si cambia algo.
7. `cp-seo`: `publicacion.md`.
8. Subida en privado con publicación a las 24 h (cuando la API de YouTube esté autorizada). Hasta entonces, deja el vídeo en fase «revision».
9. Commit en la rama del canal y nota breve en `CALENDARIO.md`.
