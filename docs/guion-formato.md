# Formato de guion.json (motor `remotion/src/motor.jsx`)

```json
{
  "formato": "short | largo",
  "tema": "noche | brasa | radar | glaciar | papel",
  "musica": "archivo de musica/ (ver musica/README.md)",
  "cierre": "Créditos de la pantalla final (solo Short)",
  "relieve": 0.7,
  "sfx": true,
  "gancho": [{"txt": "TEXTO", "estilo": "pequeno | grande | alerta | oro", "a": 0.2}],
  "escenas": [{ ... }]
}
```

Cada escena empieza cuando se narra su primera palabra. Campos de una escena:

| Campo | Qué hace |
|---|---|
| `texto` | Narración (obligatorio). Números con letras. |
| `cam` | `[lon, lat, ancho_en_grados]` (ancho 1-4 = ciudad, 5-15 = región, 20-80 = continente, 190 = mundo) |
| `resalte` | `{"ESP": "oro", "RUS": "rojo", "FRA": "" }` códigos ISO-3 |
| `etiquetas` | `[{"p": [lon, lat], "txt": "TEXTO", "tam": 36, "estilo": "oro | rojo | agua"}]` |
| `lineas` | `[{"pts": [[lon,lat],...], "estilo": "ruta | frontera | flujo | discontinua", "color": "rojo | oro"}]` |
| `marcadores` | `[{"p": [lon, lat], "tipo": "pulso | explosion", "color": "rojo"}]` |
| `tarjeta` | ver abajo |
| `atenuar` | 0-0,6: oscurece el mapa (útil con tarjetas grandes) |
| `hasta` | nº de escenas extra que se mantienen los elementos |
| `capitulo`, `num` | solo largo: rótulo de capítulo |
| `coropleta` | mapa por comunidades autónomas: `{"valores": {"Andalucía": 9.1, ...}, "color": "oro | rojo", "titulo": "...", "sufijo": " %", "fuente": "INE", "hasta": 0, "leyenda": false}` (`leyenda: false` quita la leyenda; con todos los valores iguales, las comunidades salen en color pleno). Nombres exactos de `remotion/public/espana-ccaa.json` (Andalucía, Aragón, Principado de Asturias, Canarias, Cantabria, Castilla y León, Castilla-La Mancha, Cataluña, Ceuta, Extremadura, Navarra, Galicia, Illes Balears, La Rioja, Comunidad de Madrid, Melilla, Región de Murcia, País Vasco, Comunitat Valenciana). Si Canarias queda fuera de cuadro sale en un recuadro. Leyenda con mínimo y máximo automática. Usa `cam` de España (`[-3.7, 40, 14]`) y no pongas `atenuar` en esa escena. |

Tarjetas (`tarjeta.tipo`):
- `cifra`: `antetitulo, cifra, decimales, prefijo, sufijo, texto, nota, fuente` (cuenta animada)
- `barras`: `titulo, datos: [{etiqueta, valor, destacar}], sufijo, fuente`
- `lista`: `titulo, items: [...]`, `fuente`
- `cronologia`: `titulo, filas: [["FECHA", "texto"]]`, `fuente`
- `texto`: `antetitulo, titulo, destacado, texto, fuente`
- `hemiciclo`: `titulo, mayoria, partidos: [{nombre, escanos, color}]` (de izquierda a derecha)
- `posicion`: `arriba | abajo` (opcional)

Coordenadas: usa siempre valores reales (capitales, fronteras). Mapa base: Natural Earth 50m (países).

Penas de prisión y otras cifras con meses: no las pongas en `barras` con decimales («12,3» por «12 años y 3 meses» confunde). Usa `lista` o `cifra` con el texto «12 años y 3 meses».

Primera escena de un Short: sin `etiquetas` (el gancho ocupa la parte alta de la pantalla y las tapa). Usa solo `marcadores` y `resalte`.

Campos generales nuevos:
- `relieve` (0-1, por defecto 0,7): relieve sombreado sobre la tierra (Terrain Tiles de AWS Open Data; `scripts/relieve.py` lo genera, el flujo de producción lo cachea). `0` lo quita.
- `sfx` (por defecto `true`): efectos de sonido sintéticos (`scripts/sfx.py`): «whoosh» en los movimientos de cámara y «pop» al entrar una tarjeta. `false` los quita.
- La música baja sola mientras habla la voz y sube un poco en las pausas.

## Escenas sin mapa (desde el 21/12/2026)

Campos de escena:
- `imagen`: foto, cuadro o documento de archivo a pantalla completa, con movimiento lento («Ken Burns») y el color del tema (`tinte: "color"` para dejar el color original).
  `{"commons": ["Nombre en Commons.jpg", "alternativa.jpg"], "foco": [x%, y%], "zoom": [1.05, 1.2], "deriva": [dx%, dy%], "credito": "Autor · licencia"}`.
  En vez de `commons` vale `url` (con `autor` y `licencia`) o `archivo` (en `videos/<carpeta>/img/`). Si no se encuentra, sale un fondo liso y un «AVISO imagen» en el registro.
  `foco` es el punto que no se recorta (la cara: suele ser `[50, 25-35]`). Con imagen, la tarjeta va abajo; que sea corta (`cita`, `concepto`, `texto`).
  En vez de `commons`, lo más cómodo es `"catalogo": "<clave>"` (imagen ya comprobada en `docs/catalogo-imagenes.md`, con su autor y licencia).
  `mov` (movimiento): `acercar` (por defecto), `alejar`, `izquierda`, `derecha`, `subir`, `bajar`, `detalle` (zoom fuerte al `foco`) o `quieta`; `paneo` / `paneo-inverso` recorre de lado a lado un cuadro ancho (batallas, asambleas, tratados). Alterna movimientos entre escenas seguidas.
- `transicion` (escenas con `imagen` o `fondo`): `fundido` (por defecto), `barrido`, `cortinilla` (círculo), `zoom` o `corte` (seco, para golpes de efecto). No uses la misma tres veces seguidas.
- `fondo: "liso"`: tapa el mapa con un fondo del tema y una rejilla tenue; la tarjeta va arriba (Short) o centrada y ancha (largo).

Tarjetas nuevas:
- `cita`: `texto, autor, obra, fuente` (comillas y letra con serifa)
- `concepto`: `categoria, termino, definicion, ejemplo, antes_ejemplo, fuente` (entrada de diccionario con el caso real)
- `versus`: `titulo, izq: {nombre, items, color}, der: {nombre, items, color}, fuente` (dos columnas)
- `pregunta`: `antetitulo, pregunta, opciones: [...], correcta (índice), revelar (s desde el inicio de la escena; por defecto, al final), fuente`. Con `revelar: 99` no se revela (la respuesta va en la escena siguiente).
- `pasos`: `titulo, pasos: [...]` (diagrama de proceso con flechas)
- `linea`: `titulo, etiquetas: ["1976", …, "2024"], series: [{nombre, color (oro|rojo|gris), valores: [...]}], sufijo, min, max, fuente` (la línea se dibuja durante la escena)
- `documento`: `titulo, articulo, antes, destacado, despues, giro, fuente` (hoja de papel con la frase clave subrayada con rotulador: leyes, tratados, cartas)
- `organigrama`: `titulo, raiz, ramas: [{nombre, texto}], fuente` (poderes, instituciones, quién elige a quién)
- `retratos`: `titulo, personas: [{nombre, texto, destacar, foco, catalogo | commons | url}], fuente` (2-3 retratos en fila; `montar.py` baja las imágenes)
- `titular`: `antetitulo, texto, destacar: [índices de palabras en color], ritmo` (frase enorme palabra a palabra, sin caja; para cambiar de ritmo sobre `fondo: "liso"`)

Variedad mínima por Short: 3 tipos de escena, como mucho la mitad con mapa, 2 movimientos de imagen distintos y 2 transiciones distintas.
- `clip`: vídeo real a pantalla completa, sin sonido, con el color del tema (`tinte: "color"` lo deja como viene), `foco`, `desde` (segundo de arranque) y `credito`. Fuentes: `catalogo` (clave de `docs/catalogo/videos_*.json`), `commons` ("File:….webm", archivo histórico libre), `archive` + `archivo` (Internet Archive, solo dominio público o CC sin NC/ND), `pexels` o `pixabay` (una consulta en inglés: «parliament», «stock market», «container ship»; `n` elige otro resultado), `url` o `archivo` (videos/<carpeta>/clips/). Úsalo para dar movimiento real entre mapas y tarjetas: como mucho un tercio de las escenas.
- `fondo: "duo"` + `imagenes: [{…}, {…}]`: dos imágenes enfrentadas (arriba/abajo en Short, lado a lado en largo) con rótulo (`etiqueta`) y un «VS». Para personajes cara a cara (Maquiavelo contra Hobbes, Cánovas y Sagasta). Cada imagen admite `catalogo`, `commons`, `url` o `archivo`, `foco` y `tinte`.
- `fondo: "mosaico"` + `imagenes` (3 a 6): rejilla que se va llenando, con `destacar` (índice que sale en oro). Para «los 6 que…», familias de ideas o una galería de reyes; deja sitio a una tarjeta debajo.
- `fondo: "globo"`: globo terráqueo que gira de `globo.de` a `globo.a` (`[lon, lat]`), con `resalte` (códigos ISO-3) y `puntos` que laten. Ideal para abrir un tema internacional o para «¿dónde está…?»; la escena siguiente puede seguir con el mapa plano de la zona.
