# Producción automática (lo que hace cada sesión programada)

Ritmo semanal (plan YPP, desde el 15/12/2026): **un Short cada día**, también el domingo, y **un vídeo largo los viernes** (el viernes hay Short y largo). El lunes, además, investigación (09:17). Plan completo y objetivos: Claude Doc «Plan YPP: Cartografía del Poder» y la sección «Crecimiento» al final de este documento.

## Pasos

1. **Contexto.** Lee `README.md`, `CALENDARIO.md`, el último `investigacion/AAAA-SNN.md` y `docs/guion-formato.md`.
2. **Tema.** Toma un tema de la investigación de la semana que no se haya hecho (míralo en `CALENDARIO.md`). **Línea editorial desde el 13/12/2026: España primero** (al menos 5 de cada 6 vídeos): política y tribunales, corrupción, elecciones y su aritmética, España en el mundo (Marruecos, Ceuta y Melilla, Gibraltar, UE, OTAN), economía y vivienda en España. Prioriza lo que esté en la conversación esa semana, con conflicto, personas o una cifra llamativa; evita lo puramente técnico o didáctico (investidura y Estonia no pasaron de 65 vistas). **Antes de elegir un Short, ejecuta `python3 scripts/titulares.py`**: si hay una noticia de España de las últimas 24 h con conflicto o cifra, tiene prioridad sobre el plan de la semana. Para los largos funcionan mejor los temas que se buscan y no caducan, con ángulo español (Ceuta y Melilla, Gibraltar, el Sáhara, la ruta canaria, vivienda o sueldos por comunidades, el narcotráfico en España); las comparativas por comunidades o provincias sirven para los dos formatos. No repitas el mismo tema dos días seguidos. Los largos, preferiblemente el tema marcado como «vídeo largo de la semana». Si la investigación de la semana no existe, ejecuta `python3 scripts/titulares.py` y elige tú con el mismo criterio.
3. **Verificación.** Busca cada dato en al menos dos fuentes (búsqueda web; El País solo por titulares, porque bloquea la lectura automática). Escribe `videos/AAAA-MM-slug/verificacion.md` (afirmación · fuente · estado). Lo que no se pueda verificar no entra. En política: neutral, sin opinión.
4. **Guion.** `videos/AAAA-MM-slug/guion.json` según `docs/guion-formato.md`:
   - Short: **90-120 palabras (35-45 segundos)**, 5-7 escenas. Gancho de 2-3 líneas con **la cifra o el conflicto en pantalla antes de 1 segundo** (primer `a` ≤ 0,2 y la línea `grande` u `oro` ≤ 1,0); nada de «hoy os explico». La primera frase narrada ya es el dato. **Final en bucle**: la última frase enlaza con la primera para que se vuelva a ver. La penúltima escena hace una pregunta al espectador («¿Y en tu comunidad?»).
   - Largo: **1.400-1.800 palabras (8-12 minutos)**, 6-8 capítulos, 30-45 escenas. Los primeros 30 segundos prometen lo que se va a ver y enseñan el mapa final. Cada largo lleva **al menos un dato o mapa propio** (un cruce de INE, CIS, Eurostat o Interior hecho por el canal, explicado en la descripción): es lo que lo distingue de una plantilla y protege frente a la política de contenido no auténtico de YouTube.
   - Variación: no repitas la estructura del vídeo anterior (orden de tarjetas, tipo de gancho); alterna tarjetas `cifra`, `barras`, `cronologia`, `hemiciclo` y mapas.
   - Diseño (`tema`) y música (`musica`) distintos de los del vídeo anterior.
   - Números con letras en el texto narrado; en las tarjetas, con cifras.
5. **Publicación.** `videos/AAAA-MM-slug/publicacion.json` (copia el formato de uno anterior). Título:
   - Short: **menos de 50 caracteres** sin contar « #Shorts», con cifra + quién + giro («España, más hacinada: el doble que en 2018»). Prohibido «qué ha pasado», «explicado», «todo lo que debes saber».
   - Largo: la búsqueda primero y una pregunta o promesa («¿Por qué Ceuta es España? El mapa que lo explica»), menos de 70 caracteres.
   - Miniatura del largo: mapa de España o de la zona, **una cifra grande y como mucho tres palabras**, alto contraste, un solo foco.
   - Descripción del Short: primera línea = la pregunta al espectador; después, «▶ El vídeo largo de esta semana: <enlace>» si ya está publicado.
   - `lista_reproduccion`: el nombre de la serie (se crea sola si no existe): «El mapa de España» (territorio, fronteras, comunidades), «España en cifras» (economía, vivienda, sociedad), «Tribunales y poder» (política, corrupción, solo autos y sentencias) o «España en el mundo».
   Además: título fiel al contenido, descripción con la frase de IA, fuentes en APA 7 con enlace, crédito de la música; en los largos, `{CAPITULOS}` en la descripción (se rellena solo).
6. **Subir el texto.** Commit en `main` y `git push` (solo texto: nunca vídeo ni audio).
7. **Producir.** Lanza la acción **Producir vídeo** (`producir.yml`) con `carpeta=videos/AAAA-MM-slug` y `subir=si`:
   `gh api -X POST repos/josemaa123456789/cartografia-del-poder/actions/workflows/producir.yml/dispatches -f ref=main -f "inputs[carpeta]=videos/AAAA-MM-slug" -f "inputs[subir]=si"`
   Espera a que termine (Short ≈ 20-30 min, largo ≈ 1-2 h; consulta `gh api repos/.../actions/workflows/producir.yml/runs?per_page=1`).
8. **Revisar.** `git pull`. Mira `videos/AAAA-MM-slug/hoja.png` (fotogramas): textos legibles, nada tapado, mapa correcto. Compara `transcripcion.txt` con `narracion.txt`: palabras clave bien dichas.
9. **Publicar o corregir.**
   - Bien: `scripts/despachar.sh estado-video.yml video_id=<ID de resultado.json> estado=public hora=<HH:MM>` con la hora de publicación de la tabla de «Crecimiento» (queda programado; si la hora ya pasó, se publica en el acto).
   - Mal: corrige el guion y repite desde el paso 6 (una vez). Si sigue mal, déjalo en privado y explícalo en el resumen.
10. **Registro.** Añade la fila en `CALENDARIO.md` (fecha, carpeta, formato, tema, diseño, enlace y estado), commit y push.
11. **Resumen final** (llega al móvil del propietario): qué se ha publicado, enlace y cualquier problema.

Nunca: inventar datos, publicar algo sin revisar la hoja y la transcripción, tocar los secretos, ni subir archivos de vídeo o audio al repositorio.

## Crecimiento (plan YPP aprobado por el propietario el 14/12/2026)

Objetivos: **31/01/2027** 150 suscriptores, 1.500 vistas de Shorts al día, un Short de más de 20.000 vistas, 5 suscriptores por cada 1.000 vistas y un largo de más de 1.000 vistas · **30/04/2027** 500 suscriptores y 3.000 horas de largos (nivel inferior del YPP) · **finales de 2027** 1.000 suscriptores y 8.000 horas (YPP completo con las reglas de 2027). Si al 31/01 los largos siguen por debajo de 300 vistas de media, se revisa el plan.

Hora de publicación (se prueba y se decide con datos a 48 h):

| Semanas | Hora (Madrid) |
|---|---|
| 15/12 – 28/12/2026 | 14:00 |
| 29/12/2026 – 11/01/2027 | 20:30 |
| Desde el 12/01/2027 | la que haya dado más vistas a 48 h de media (lo decide la investigación del lunes 12/01 y lo anota aquí) |

Medición: la investigación de cada lunes incluye vistas de Shorts por día, suscriptores por cada 1.000 vistas, vistas de los largos y, cuando el token tenga el permiso de Analytics, horas de largos y porcentaje que sigue viendo los Shorts. Si un formato o tema sigue sin funcionar dos semanas, se deja.
