# Formato de guion.json (motor `remotion/src/motor.jsx`)

```json
{
  "formato": "short | largo",
  "tema": "noche | brasa | radar | glaciar | papel",
  "musica": "archivo de musica/ (ver musica/README.md)",
  "cierre": "Créditos de la pantalla final (solo Short)",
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
