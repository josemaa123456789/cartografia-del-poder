> **PRODUCCIÓN PARADA desde el 28/12/2026.** El propietario ha pedido cambiar el canal de nicho y rehacerlo entero.
> Si eres una sesión programada (Short diario, largo de los viernes o investigación de los lunes): **no produzcas, no subas y no publiques nada** hasta nuevo aviso. Termina con un resumen de una línea: «Producción parada por el cambio de nicho».
> Lo que sigue describe el formato antiguo y queda solo como referencia.

# Producción automática (lo que hace cada sesión programada)

Ritmo semanal (plan YPP, desde el 15/12/2026): **un Short cada día**, también el domingo, y **un vídeo largo los viernes** (el viernes hay Short y largo). El lunes, además, investigación (09:17). Plan completo y objetivos: Claude Doc «Plan YPP: Cartografía del Poder» y la sección «Crecimiento» al final de este documento.

## Pasos

0. **¿Ya hay vídeo hoy?** Mira `CALENDARIO.md`: si ya hay una fila con la fecha de hoy y el mismo formato (Short o largo), o si es el encargo del largo y ya hay un largo con fecha de esta semana (lunes a domingo), **no produzcas nada**: termina con un resumen de una línea. La semana 22-27/12/2026 ya está toda programada a mano.
1. **Contexto.** Lee `README.md`, `CALENDARIO.md`, el último `investigacion/AAAA-SNN.md` y `docs/guion-formato.md`.
2. **Serie y tema.** Mira primero la sección «Series y variedad» (más abajo): decide qué serie toca hoy según lo publicado en los últimos 7 días de `CALENDARIO.md`. Si toca **Actualidad**, toma un tema de la investigación de la semana que no se haya hecho (míralo en `CALENDARIO.md`). **Línea editorial desde el 13/12/2026: España primero** (al menos 5 de cada 6 vídeos): política y tribunales, corrupción, elecciones y su aritmética, España en el mundo (Marruecos, Ceuta y Melilla, Gibraltar, UE, OTAN), economía y vivienda en España. Prioriza lo que esté en la conversación esa semana, con conflicto, personas o una cifra llamativa; evita lo puramente técnico o de procedimiento (investidura y Estonia no pasaron de 65 vistas); lo educativo va en las series de abajo, contado como historia con personas y un giro, no como explicación de un trámite. **Antes de elegir un Short, ejecuta `python3 scripts/titulares.py`**: si hay una noticia de España de las últimas 24 h con conflicto o cifra, tiene prioridad sobre el plan de la semana. Para los largos funcionan mejor los temas que se buscan y no caducan, con ángulo español (Ceuta y Melilla, Gibraltar, el Sáhara, la ruta canaria, vivienda o sueldos por comunidades, el narcotráfico en España); las comparativas por comunidades o provincias sirven para los dos formatos. No repitas el mismo tema dos días seguidos. Los largos, preferiblemente el tema marcado como «vídeo largo de la semana». Si la investigación de la semana no existe, ejecuta `python3 scripts/titulares.py` y elige tú con el mismo criterio.
3. **Verificación.** Busca cada dato en al menos dos fuentes (búsqueda web; El País solo por titulares, porque bloquea la lectura automática). Escribe `videos/AAAA-MM-slug/verificacion.md` (afirmación · fuente · estado). Lo que no se pueda verificar no entra. En política: neutral, sin opinión.
4. **Guion.** `videos/AAAA-MM-slug/guion.json` según `docs/guion-formato.md`:
   - Short: **90-120 palabras (35-45 segundos)**, 5-7 escenas. Gancho de 2-3 líneas con **la cifra o el conflicto en pantalla antes de 1 segundo** (primer `a` ≤ 0,2 y la línea `grande` u `oro` ≤ 1,0); nada de «hoy os explico». La primera frase narrada ya es el dato. **Final en bucle**: la última frase enlaza con la primera para que se vuelva a ver. La penúltima escena hace una pregunta al espectador («¿Y en tu comunidad?»).
   - Largo: **1.400-1.800 palabras (8-12 minutos)**, 6-8 capítulos, 30-45 escenas. Los primeros 30 segundos prometen lo que se va a ver y enseñan el mapa final. Cada largo lleva **al menos un dato o mapa propio** (un cruce de INE, CIS, Eurostat o Interior hecho por el canal, explicado en la descripción): es lo que lo distingue de una plantilla y protege frente a la política de contenido no auténtico de YouTube.
   - Variación (obligatoria, ver «Series y variedad»): cada Short usa **al menos 3 tipos de escena distintos** y **como mucho la mitad de las escenas con mapa de fondo**; las demás, `imagen` (retrato, cuadro, foto o documento de archivo), `fondo: "liso"` con `concepto`, `cita`, `versus`, `pregunta` o `pasos`. La primera escena no puede ser del mismo tipo que la del Short anterior. No repitas la estructura del vídeo anterior (orden de tarjetas, tipo de gancho).
   - Diseño (`tema`) y música (`musica`) distintos de los del vídeo anterior.
   - Números: con la voz de ElevenLabs, cifras en el texto narrado («En 1640», «85 metros», «1.286 euros»): así salen bien en los subtítulos. Ordinales de reyes con letra («Felipe Segundo»).
   - Imágenes y vídeo real: busca en el catálogo con `python3 scripts/buscar_imagen.py "<palabras>"` (más de 14.000 imágenes y 2.669 vídeos de archivo libres en `docs/catalogo/`) y úsalos con `"imagen": {"catalogo": "<clave>"}` o `"clip": {"catalogo": "<clave>", "desde": <segundo>}`. Fondos `duo` y `mosaico` para comparar personas.
   - Trampas vistas: un `titular` encima de un retrato oscuro no se lee (ponlo en `fondo: "liso"`); la tarjeta `lista` encima de un mapa se pisa; una coropleta para «quitar» comunidades necesita valores iguales y `"leyenda": false`; un pueblo o enclave pequeño no sale en el mapa (Natural Earth), usa foto o tarjeta.
5. **Publicación.** `videos/AAAA-MM-slug/publicacion.json` (copia el formato de uno anterior). Título:
   - Short: **menos de 50 caracteres** sin contar « #Shorts», con cifra + quién + giro («España, más hacinada: el doble que en 2018»). Prohibido «qué ha pasado», «explicado», «todo lo que debes saber».
   - Largo: la búsqueda primero y una pregunta o promesa («¿Por qué Ceuta es España? El mapa que lo explica»), menos de 70 caracteres.
   - Miniatura del largo: mapa de España o de la zona, **una cifra grande y como mucho tres palabras**, alto contraste, un solo foco.
   - Descripción del Short: primera línea = la pregunta al espectador; después, «▶ El vídeo largo de esta semana: <enlace>» si ya está publicado.
   - `lista_reproduccion`: el nombre de la serie (se crea sola si no existe): «El mapa de España» (territorio, fronteras, comunidades), «España en cifras» (economía, vivienda, sociedad), «Tribunales y poder» (política, corrupción, solo autos y sentencias) o «España en el mundo».
   Además: título fiel al contenido, descripción con la frase de IA, fuentes en APA 7 con enlace, crédito de la música; en los largos, `{CAPITULOS}` en la descripción (se rellena solo).
5b. **Fecha de publicación.** En `publicacion.json` pon `"publicar_el": "AAAA-MM-DDTHH:MM"` (hora de Madrid de la tabla de «Crecimiento»): el vídeo se sube ya programado.
6. **Subir el texto.** Commit en `main` y `git push` (solo texto: nunca vídeo ni audio).
7. **Producir.** Lanza la acción **Producir vídeo** (`producir.yml`) con `carpeta=videos/AAAA-MM-slug` y `subir=si`:
   `gh api -X POST repos/josemaa123456789/cartografia-del-poder/actions/workflows/producir.yml/dispatches -f ref=main -f "inputs[carpeta]=videos/AAAA-MM-slug" -f "inputs[subir]=si"`
   Espera a que termine (Short ≈ 20-30 min, largo ≈ 1-2 h; consulta `gh api repos/.../actions/workflows/producir.yml/runs?per_page=1`).
8. **Revisar.** `git pull`. Mira `videos/AAAA-MM-slug/hoja.png` (fotogramas): textos legibles, nada tapado, mapa correcto. Compara `transcripcion.txt` con `narracion.txt`: palabras clave bien dichas.
9. **Publicar o corregir.**
   - Bien: si no llevaba `publicar_el`, `scripts/despachar.sh estado-video.yml video_id=<ID de resultado.json> estado=public hora=<HH:MM o AAAA-MM-DD HH:MM>` con la hora de publicación de la tabla de «Crecimiento» (queda programado; si la hora ya pasó, se publica en el acto).
   - Mal: corrige el guion y repite desde el paso 6 (una vez). **Pon la versión mala en privado** (`estado-video.yml` con `estado=private`) para que no salgan dos. Si sigue mal, déjalo en privado y explícalo en el resumen.
10. **Registro.** Añade la fila en `CALENDARIO.md` (fecha, carpeta, formato, tema, diseño, enlace y estado), commit y push.
11. **Resumen final** (llega al móvil del propietario): qué se ha publicado, enlace y cualquier problema.

Nunca: inventar datos, publicar algo sin revisar la hoja y la transcripción, tocar los secretos, ni subir archivos de vídeo o audio al repositorio.

## Series y variedad (desde el 21/12/2026, a petición del propietario)

El propietario pidió el 21/12/2026 que los vídeos dejen de ser «siempre el mapa de España contándote algo» y que el canal, además de monetizar, **enseñe**: ciencia política, filosofía política, historia y personajes, aplicado a casos reales (históricos o actuales) o hipotéticos. Cada Short pertenece a una serie; la serie va en `guion.json` (`"serie"`) y en `publicacion.json` (`"serie"` y `lista_reproduccion`).

| Serie | Qué es | Escenas típicas | Ejemplos |
|---|---|---|---|
| **Actualidad** (España primero) | La noticia del día con una cifra o un conflicto, como hasta ahora | mapa, `cifra`, `barras`, `hemiciclo`, coropleta | indulto, Mesa del Congreso, alquiler |
| **Clases de poder** | Un concepto o un autor (Maquiavelo, Hobbes, Weber, Montesquieu, Duverger, D'Hondt, el votante mediano, el dilema del prisionero…) en 40 s, aplicado a **un caso concreto** | `imagen` del autor, `concepto`, `cita`, `pasos`, mapa del caso | «El héroe de Maquiavelo era un rey español» |
| **Personajes del poder** | Una figura contada desde **un momento decisivo** (Suárez y la Ley para la Reforma Política, Cánovas y el turnismo, Isabel I, Richelieu, Bismarck…) | `imagen`, `cronologia`, `cita`, mapa | «Cómo Suárez convenció a las Cortes de Franco de suicidarse» |
| **¿Y si…?** | Simulación con datos reales hecha por el canal (dato propio): otra ley electoral, otro censo, otra frontera | `versus`, `hemiciclo`, `barras`, coropleta | «El 29-N con el sistema británico» |
| **Mapas que explican** | Una pregunta sobre un mapa raro o un juego para comentar («Si tu comunidad tiene costa, desaparece») | mapa con relieve, coropleta, `cifra`, `pregunta` | «España tiene 3 fronteras que no tienen sentido» |
| **Mito o dato** | Una creencia extendida contrastada con la fuente | `pregunta` (se revela al final), `cifra`, `cita` | «¿El Rey puede negarse a firmar una ley?» |

**Reparto semanal de los 7 Shorts (desde el 22/12/2026, con los datos del nicho: `investigacion/nicho-top.md`):** 2 de Actualidad, 2 de Mapas que explican, 1 de Clases de poder, 1 de Personajes del poder y 1 de Mito o dato o ¿Y si…?. Cada tema copia una fórmula que ha funcionado en el nicho (pregunta que pica sobre un mapa o la historia de España, dato que desmiente una creencia, juego que pide comentar); anota en `verificacion.md` en qué vídeo del nicho se basa. Títulos: pregunta o dato que desmiente, con España en el título cuando se pueda. Tribunales, como mucho uno a la semana y con cifra fuerte. Nunca dos días seguidos de la misma serie educativa. Si un día hay una noticia de España muy fuerte (`titulares.py`), puede entrar como cuarto Short de Actualidad en lugar de una educativa, como mucho una vez por semana.

**Largo del viernes (7-12 min):** preferible el formato «Cada X explicado en N minutos» o «X resumido en N minutos», con la promesa de tiempo en el título (ej.: «Cada forma de gobierno explicada en 7 minutos»). Alterna entre un largo de Actualidad o geopolítica (como hasta ahora) y una **Clase completa** (8-12 min sobre un autor, una idea o un periodo, con 2-3 casos reales y un «¿y si?» con datos propios). Cada Short de Clases de poder o Personajes puede anunciar «la clase completa, el viernes».

**Reglas de las series educativas:**
- El caso aplicado tiene que ser concreto y verificable: una fecha, una votación, una cifra, una cita con su capítulo. Las citas, de la obra original (capítulo o página) y en traducción propia o de dominio público.
- Neutralidad: los conceptos se aplican a **mecanismos** (cómo funciona una ley electoral, una moción, una coalición) o a **casos históricos**. Nunca se etiqueta a un partido o político actual con un concepto valorativo («populista», «maquiavélico»).
- El material de la carrera del propietario (cuando lo comparta) va resumido en `docs/temario/` como fuente de temas e ideas; los datos y citas del vídeo se verifican igual contra la obra o la fuente primaria, y se cita la obra, no los apuntes.
- Imágenes: solo de Wikimedia Commons con licencia libre (dominio público, CC0, CC BY o CC BY-SA), o de archivos públicos con licencia indicada. `montar.py` descarga la imagen, rechaza NC/ND y deja autor y licencia en `videos/<carpeta>/imagenes.md`; copia esa tabla a la descripción. Nada de imágenes ni vídeo generados con IA de personas reales.
- Gancho de las educativas: una paradoja o una sorpresa con un nombre propio («El héroe de Maquiavelo era español», «La ley electoral que diseñó un franquista»), nunca «hoy aprendemos…».

**Medición:** `publicacion.json` lleva `"serie"`; la investigación de cada lunes compara vistas a 48 h y suscriptores por serie. Si una serie queda dos semanas seguidas por debajo de la mediana del canal, se cambia su gancho; si sigue así otras dos, se sustituye por otra.

## Crecimiento (plan YPP aprobado por el propietario el 14/12/2026)

Objetivos: **31/01/2027** 150 suscriptores, 1.500 vistas de Shorts al día, un Short de más de 20.000 vistas, 5 suscriptores por cada 1.000 vistas y un largo de más de 1.000 vistas · **30/04/2027** 500 suscriptores y 3.000 horas de largos (nivel inferior del YPP) · **finales de 2027** 1.000 suscriptores y 8.000 horas (YPP completo con las reglas de 2027). Si al 31/01 los largos siguen por debajo de 300 vistas de media, se revisa el plan.

Hora de publicación (se prueba y se decide con datos a 48 h):

| Semanas | Hora (Madrid) |
|---|---|
| 15/12 – 28/12/2026 | 14:00 |
| 29/12/2026 – 11/01/2027 | 20:30 |
| Desde el 12/01/2027 | la que haya dado más vistas a 48 h de media (lo decide la investigación del lunes 12/01 y lo anota aquí) |

Medición: la investigación de cada lunes incluye vistas de Shorts por día, suscriptores por cada 1.000 vistas, vistas de los largos y, cuando el token tenga el permiso de Analytics, horas de largos y porcentaje que sigue viendo los Shorts. Si un formato o tema sigue sin funcionar dos semanas, se deja.
