# Cartografía del Poder

Canal de YouTube de política y geopolítica explicadas con mapas y datos, en español. **Lo produce entero un equipo de agentes de IA**: tema, investigación, guion, verificación, voz sintética, mapas, montaje, miniatura, descripción y subida. Sin cara ni voz de ninguna persona.


## Línea editorial

- **Qué (desde el 13/12/2026): España primero.** Al menos 5 de cada 6 vídeos tratan de España: política, tribunales y corrupción, elecciones, España en el mundo (Marruecos, Ceuta, Melilla, Gibraltar, UE) y economía o vivienda. Los datos del canal lo respaldan: los Shorts sobre España son los más vistos. Antes, la línea era un tema de cada tipo según la actualidad (agenda de El País y medios de referencia):
  - política española (elecciones, Gobierno, Congreso, autonomías);
  - internacional y geopolítica;
  - economía (precios, empleo, vivienda, energía);
  - sociedad, ciencia o medio ambiente.
  Sin repetir región ni tipo de tema semana tras semana.
- **Cómo:** un mapa o un dato por idea; tono sereno de documental; datos verificados en dos fuentes; en política, siempre neutral: resultados, reglas y cifras, nunca opinión ni preferencia por un partido.
- **Para quién:** público hispanohablante de España y América Latina, curioso y no especialista.
- **Transparencia:** la descripción del canal y la de cada vídeo dicen que está producido con IA y enlazan todas las fuentes.

## Formatos

| Formato | Duración | Ritmo |
|---|---|---|
| Vídeo largo | 8-12 min, 16:9 | 1 por semana (sábado) |
| Short | 45-60 s, 9:16 | 3 por semana (lunes, miércoles, viernes), sacados del largo o independientes |
| Especial «Estrechos» | 6-10 min | 1 al mes: rutas y cuellos de botella |

## El equipo (`.claude/agents/`)

| Agente | Papel |
|---|---|
| `cp-productor` | Elige temas (titulares de la semana con `scripts/titulares.py` + catálogo), mantiene `CALENDARIO.md` y abre cada vídeo |
| `cp-investigador` | Dossier de fuentes primarias y cifras para cada tema |
| `cp-guionista` | Escribe `guion.json` (narración + visual de cada escena) |
| `cp-verificador` | Comprueba cada afirmación y bloquea el vídeo si algo no cuadra |
| `cp-visual` | Revisa los fotogramas renderizados y corrige mapas, gráficos y miniatura |
| `cp-seo` | Título, descripción con fuentes, capítulos, etiquetas |
| `cp-comunidad` | Respuestas a comentarios y publicaciones de Comunidad |
| `cp-analitica` | Informe semanal y ajustes del calendario |

La skill `/nuevo-video <tema> [short|largo]` ejecuta toda la cadena.

## Cadena de producción

```
productor → investigador → guionista → verificador ─✖→ guionista (máx. 2 vueltas)
                                            │ ✔
                       pipeline/producir.py (voz + mapas + montaje + miniatura)
                                            │
                              visual (revisa fotogramas) → seo
                                            │
                  subida programada en privado, se publica a las 24 h
```

`python3 pipeline/producir.py videos/<carpeta>/guion.json` genera `video.mp4` y `miniatura.png`.
Dependencias: `ffmpeg`, `espeak-ng` y `pip install matplotlib geopandas pillow kokoro-onnx soundfile`.
Voz por defecto: Kokoro (neuronal, gratuita, se ejecuta en local; voces `em_alex` y `ef_dora`, elegibles con `KOKORO_VOZ`). Para una voz de calidad profesional: `TTS_PROVEEDOR=elevenlabs` u `openai` con su clave.
Los mapas usan Natural Earth (dominio público).

## Plantillas

`remotion/src/comun.jsx` se adapta sola al formato de la composición:
- **Short (1080×1920):** mapa centrado arriba, tarjetas a lo ancho, subtítulos grandes abajo.
- **Vídeo largo (1920×1080):** mapa a pantalla completa, tarjetas en un panel lateral derecho, subtítulos en la franja inferior, rótulos de **capítulo** (`Capitulo`) que coinciden con los capítulos de la descripción y **pantalla final** (`PantallaFinal`, últimos 20 s) con hueco para los elementos de YouTube. Muestra: composición `DemoLargo`.

Los elementos de la pantalla final no se pueden poner por la API: se añaden en YouTube Studio (o se deja la pantalla final sin ellos).

## Diseños (temas)

La plantilla (`remotion/src/comun.jsx`) tiene cinco diseños con su propia paleta y tipografía. Se elige uno por vídeo con la propiedad `tema`:

| Tema | Aspecto | Tipografía | Encaja con |
|---|---|---|---|
| `noche` | Azul noche y oro | Inter | Energía, economía, comercio |
| `brasa` | Carbón y naranja | Oswald + Inter | Guerras y conflictos |
| `radar` | Negro y verde radar | Space Grotesk | Defensa, OTAN, ejércitos |
| `glaciar` | Azul hielo y cian | Montserrat | Ártico, Rusia, recursos fríos |
| `papel` | Atlas antiguo: papel y tinta roja | Playfair Display + Inter | Historia, fronteras, tratados |

**Norma:** dos vídeos seguidos nunca llevan el mismo tema, y un Short y el vídeo largo de la misma semana tampoco. Se elige por el tema del vídeo según la tabla y, si coincide con el anterior, se toma el siguiente que encaje. El tema usado se anota en `CALENDARIO.md`.

## Subida a YouTube

1. El vídeo final y la miniatura se dejan en un enlace de descarga directa (almacén de Creative Claw).
2. Se lanza la acción **Subir a YouTube** (`.github/workflows/subir-youtube.yml`) con la carpeta y los enlaces.
3. `scripts/subir_youtube.py` lee `videos/<carpeta>/publicacion.json` y sube el vídeo con las credenciales guardadas como secretos del repositorio (`YT_CLIENT_ID`, `YT_CLIENT_SECRET`, `YT_REFRESH_TOKEN`).

Hasta que el proyecto de Google Cloud pase la auditoría de la API de YouTube, todo lo subido queda en **privado**.

## Salvaguardas

1. **Ninguna cifra sin fuente.** Si el verificador no puede comprobarla, se quita.
2. **Ventana de 24 h:** cada vídeo se sube como privado con publicación programada; el propietario puede pararlo sin hacer nada más.
3. **Nada de imágenes realistas generadas** (caras, escenas, falsos vídeos): solo mapas, gráficos y rótulos.
4. **Variedad real entre vídeos** (tema, estructura, mapas propios): la norma de YouTube sobre contenido no auténtico retira la monetización a los vídeos repetitivos o en serie.
5. Etiqueta de contenido alterado o sintético de YouTube cuando proceda, y revisión de la ley europea de IA (art. 50) antes del lanzamiento.
6. En periodos electorales de cualquier país, respetar las vedas de publicación de encuestas.

## Lo que falta para lanzar (una sola vez)

- [ ] Crear la cuenta de Google y el canal «Cartografía del Poder» (comprobar que el nombre y el identificador @ están libres).
- [ ] Elegir voz: Kokoro (gratis) o un servicio de pago (ElevenLabs u OpenAI) si se quiere más naturalidad.
- [ ] Autorizar la API de YouTube para la subida automática.
- [ ] Repositorio propio para el canal y tareas programadas semanales.
