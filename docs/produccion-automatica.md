# Producción automática (lo que hace cada sesión programada)

Ritmo semanal: **lunes** investigación (09:17) + Short · **martes** vídeo largo · **miércoles** Short · **jueves** Short · **viernes** vídeo largo · **sábado** Short. Domingo, descanso.

## Pasos

1. **Contexto.** Lee `README.md`, `CALENDARIO.md`, el último `investigacion/AAAA-SNN.md` y `docs/guion-formato.md`.
2. **Tema.** Toma un tema de la investigación de la semana que no se haya hecho (míralo en `CALENDARIO.md`). **Línea editorial desde el 13/12/2026: España primero** (al menos 5 de cada 6 vídeos): política y tribunales, corrupción, elecciones y su aritmética, España en el mundo (Marruecos, Ceuta y Melilla, Gibraltar, UE, OTAN), economía y vivienda en España. Prioriza lo que esté en la conversación esa semana, con conflicto, personas o una cifra llamativa; evita lo puramente técnico o didáctico. No repitas el mismo tema dos días seguidos. Los largos, preferiblemente el tema marcado como «vídeo largo de la semana». Si la investigación de la semana no existe, ejecuta `python3 scripts/titulares.py` y elige tú con el mismo criterio.
3. **Verificación.** Busca cada dato en al menos dos fuentes (búsqueda web; El País solo por titulares, porque bloquea la lectura automática). Escribe `videos/AAAA-MM-slug/verificacion.md` (afirmación · fuente · estado). Lo que no se pueda verificar no entra. En política: neutral, sin opinión.
4. **Guion.** `videos/AAAA-MM-slug/guion.json` según `docs/guion-formato.md`:
   - Short: 110-150 palabras, 5-7 escenas, gancho de 2-3 líneas.
   - Largo: 900-1.200 palabras (6-8 minutos), 5-6 capítulos, 18-30 escenas.
   - Diseño (`tema`) y música (`musica`) distintos de los del vídeo anterior.
   - Números con letras en el texto narrado; en las tarjetas, con cifras.
5. **Publicación.** `videos/AAAA-MM-slug/publicacion.json` (copia el formato de uno anterior): título fiel al contenido, descripción con la frase de IA, fuentes en APA 7 con enlace, crédito de la música; en los largos, `{CAPITULOS}` en la descripción (se rellena solo).
6. **Subir el texto.** Commit en `main` y `git push` (solo texto: nunca vídeo ni audio).
7. **Producir.** Lanza la acción **Producir vídeo** (`producir.yml`) con `carpeta=videos/AAAA-MM-slug` y `subir=si`:
   `gh api -X POST repos/josemaa123456789/cartografia-del-poder/actions/workflows/producir.yml/dispatches -f ref=main -f "inputs[carpeta]=videos/AAAA-MM-slug" -f "inputs[subir]=si"`
   Espera a que termine (Short ≈ 20-30 min, largo ≈ 1-2 h; consulta `gh api repos/.../actions/workflows/producir.yml/runs?per_page=1`).
8. **Revisar.** `git pull`. Mira `videos/AAAA-MM-slug/hoja.png` (fotogramas): textos legibles, nada tapado, mapa correcto. Compara `transcripcion.txt` con `narracion.txt`: palabras clave bien dichas.
9. **Publicar o corregir.**
   - Bien: `scripts/despachar.sh estado-video.yml video_id=<ID de resultado.json> estado=public`.
   - Mal: corrige el guion y repite desde el paso 6 (una vez). Si sigue mal, déjalo en privado y explícalo en el resumen.
10. **Registro.** Añade la fila en `CALENDARIO.md` (fecha, carpeta, formato, tema, diseño, enlace y estado), commit y push.
11. **Resumen final** (llega al móvil del propietario): qué se ha publicado, enlace y cualquier problema.

Nunca: inventar datos, publicar algo sin revisar la hoja y la transcripción, tocar los secretos, ni subir archivos de vídeo o audio al repositorio.
