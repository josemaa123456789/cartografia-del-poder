---
name: nuevo-video
description: Produce un vídeo completo de Cartografía del Poder (tema, dossier, guion, verificación, render, revisión visual y metadatos) coordinando a los agentes cp-*. Úsala con "/nuevo-video <tema> [short|largo]" o cuando pidan el vídeo de la semana.
---
# Producir un vídeo de Cartografía del Poder

Argumentos: `<tema> [short|largo]` (por defecto, short). Sin tema, lo elige `cp-productor` con la sección «Series y variedad» de `docs/produccion-automatica.md` y el catálogo `docs/catalogo-temas.md` (temas atemporales por serie).

1. `cp-productor`: abre la carpeta y la ficha.
2. `cp-investigador`: `dossier.md`.
3. `cp-guionista`: `guion.json`.
4. `cp-verificador`: si hay ✎ o ✖, vuelve al paso 3 (máximo dos vueltas; si no, bloqueo en la ficha).
5. Montaje: `python3 scripts/montar.py videos/<carpeta>` (motor `remotion/src/motor.jsx`; campos en `docs/guion-formato.md`), con **diseño y música distintos a los del vídeo anterior** y la variedad mínima (3 tipos de escena, ≤ mitad con mapa, 2 movimientos y 2 transiciones). Imágenes: `"catalogo": "<clave>"` de `docs/catalogo-imagenes.md`. Voz: ElevenLabs si hay `ELEVENLABS_API_KEY` (voz `ELEVENLABS_VOICE_ID`, por defecto Nico), si no Chatterbox.
6. `cp-visual`: revisa los fotogramas y repite el render si cambia algo.
7. `cp-seo`: `publicacion.md`.
8. Subida en privado con publicación a las 24 h (cuando la API de YouTube esté autorizada). Hasta entonces, deja el vídeo en fase «revision».
9. Commit en la rama del canal y nota breve en `CALENDARIO.md`.
