# Herramientas y fuentes para el motor del canal (revisado el 21/12/2026)

Qué hay instalado, qué se puede añadir y qué se ha descartado. Todo lo que entra en un vídeo tiene que poder usarse en un **canal monetizado** (uso comercial) y tiene que estar acreditado en la descripción.

## Ya en el motor

| Pieza | Para qué | Notas |
|---|---|---|
| Remotion + d3-geo | Mapas, tarjetas, globo, subtítulos palabra a palabra | `remotion/src/motor.jsx`, `comun.jsx` |
| Relieve (Terrain Tiles de AWS Open Data) | Relieve sombreado de los mapas | `scripts/relieve.py`, cacheado en Actions |
| Natural Earth | Países (dominio público) | `remotion/public/paises.json` |
| Wikimedia Commons | Retratos, cuadros, grabados, documentos | `scripts/catalogo_imagenes.py` comprueba licencia y tamaño; NC/ND rechazadas |
| ElevenLabs (TTS) | Voz de pago, tiempos por palabra | `scripts/voz.py`; Chatterbox de respaldo |
| Música | Biblioteca de audio de YouTube | `musica/README.md` |
| Efectos | Sintéticos propios (whoosh, pop, tic) | `scripts/sfx.py` |

## Fuentes de imágenes libres para añadir al catálogo

| Fuente | Licencia | Cómo | Prioridad |
|---|---|---|---|
| Biblioteca Nacional de España (Biblioteca Digital Hispánica, Hemeroteca Digital) | Obras en dominio público bajo CC BY 4.0, uso comercial permitido; citar «Imágenes procedentes de los fondos de la Biblioteca Nacional de España» ([BNE](https://bne.es/en/services/document-reproduction/use-of-reproductions)) | `"imagen": {"url": …, "autor": "BNE", "licencia": "CC BY 4.0"}` | Alta: grabados, mapas antiguos, prensa histórica española |
| Openverse (buscador de Creative Commons de WordPress) | Filtrable por uso comercial ([API](https://apis.io/apis/openverse/openverse-images-api/)) | Añadir a `catalogo_imagenes.py` como segunda búsqueda | Media |
| Library of Congress, NARA, Flickr Commons | Dominio público o «sin restricciones conocidas» | Por URL, revisando cada ficha | Media (historia de EE. UU. y Guerra Fría) |
| NASA (Blue Marble, Visible Earth) | Dominio público | Textura de satélite para el globo y fondos | Media |
| Europeana | Varía por objeto (filtrar PD y CC0); necesita clave gratuita | Pendiente | Baja |

## Otras piezas que valen la pena

- **Mapas reales con MapLibre o Cesium** (skill `remotion-maps` instalada): MapLibre no necesita clave y da teselas reales y globo; Cesium hace vuelos sobre el terreno. Útil para «Mapas que explican» (Llívia, Gibraltar, Ceuta). Coste: más tiempo de render; probar en un largo antes de pasarlo a los Shorts.
- **Efectos de sonido y música de ElevenLabs** por la API con la misma clave: efectos a medida (papel, pluma, multitud, campanas) y música propia para cada serie. Antes de usar la música, leer las condiciones del plan (la página de ayuda no lo deja claro y el modelo `music_v1` se retira el 31/01/2027). Mientras tanto, música de la Biblioteca de audio de YouTube.
- **Datos abiertos con API** para los «¿Y si…?» y las cifras: INE (API JSON), Eurostat, Ministerio del Interior (resultados electorales), CIS (estudios y microdatos), datos.gob.es.
- **Analítica**: reautorizar el token con `yt-analytics.readonly` (`scripts/autorizar_youtube.py` en el ordenador de Jose) para tener retención y horas; es la única forma de saber qué escena hace que la gente se vaya.

## Descartado

- Vídeo o caras generadas con IA de personas reales (norma del canal y reglas de YouTube sobre personas reales en temas sensibles).
- Voces abiertas con licencia no comercial (OmniVoice, Fish, etc.; ver memoria de voz).
- Imágenes con licencia NC o ND, o sin licencia clara (aunque estén en Google Imágenes).
