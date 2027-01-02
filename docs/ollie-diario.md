# Producción diaria de «Good Luck, Ollie»

Un episodio nuevo cada día, público a las 21:00 de Madrid. Rama de trabajo: `claude/project-thread-p8jj2i`. Se trabaja con un día de margen: hoy se hace el de mañana.

1. **Estado.** Sube el número `revision` de `docs/ollie-ajustes.json` y haz push: el flujo «Ajustes y estado de vídeos» pone títulos y miniaturas pendientes y escribe en su registro cómo va cada vídeo. Si la miniatura da 403, el canal sigue sin verificar por teléfono.
2. **Idea.** Una regla imposible que se entienda en el título (menos de 60 caracteres, «What If…»), con un precio que solo se descubre al final. Mira `investigacion/global/2026-12-ronda3-ingles.json` (qué funciona) y la tabla de abajo (no repetir estructura, giro ni final).
3. **Guion.** `videos/AAAA-MM-tema/historia.py`, con las piezas de `scripts/guion_historia.py`; modelo: `videos/2026-12-every-lie/historia.py`. Unas 1.350 palabras o más: tiene que pasar de 8 minutos. Gancho con la primera consecuencia en 15 segundos, la regla antes de 35, un chiste por plano, algo sembrado a mitad que se cobra al final, y una pregunta al espectador para acabar. Cada episodio estrena al menos un decorado, objeto o personaje dibujado.
4. **Mirar antes de gastar.** `python3 scripts/historia_estimada.py videos/<carpeta>` y fotogramas sueltos con `npx remotion still`.
5. **Miniatura.** Componente propio en `remotion/src/historia/miniatura.jsx`, guardada como `miniatura.png` en la carpeta. Dos figuras grandes, 2-3 palabras.
6. **Producir.** `publicacion.json` con `"subir": false` y push de `historia.json`. Revisar `revision/voz.txt` (frases con `!!`) y las hojas de fotogramas.
7. **Subir.** `"subir": true` y `"publicar_el": "AAAA-MM-DDTHH:MM"` (Madrid), cambiando también `version` en `historia.json` para que arranque. Después, `"subir": false` y `video_id`.
8. **Apuntar** el episodio en la tabla. La subida ya pone la miniatura: en `docs/ollie-ajustes.json` solo van las que hayan fallado (YouTube limita cuántas se ponen al día), y se quitan al quedar puestas.

Límites: 131.000 créditos de ElevenLabs al mes (unos 3.300 por episodio). Cada subida gasta 1.600 de las 10.000 unidades diarias de YouTube. El repositorio es público: ni audios, ni vídeos, ni claves.

| Fecha | Carpeta | Regla | Precio o giro | Vídeo |
|---|---|---|---|---|
| 29/12/2026 | 2026-12-new-language | Un idioma nuevo cada noche | Olvidas a la persona; aprendes el de la abuela | RXYTnctBFmA |
| 30/12/2026 | 2026-12-every-lie | Cada mentira se cumple si alguien la cree | «I'm fine»: dejas de sentir; solo tu padre no se lo cree | WI0h9T8gfho |
| 31/12/2026 | 2026-12-thousand-words | Te quedan 1.000 palabras para siempre (contador en pantalla) | Gasta el discurso de boda a través de una puerta; las manos no cuentan; las 3 últimas, para el bebé | 4ut-O_1s6SE |
| 01/01/2027 | 2026-12-older-every-morning | Un año más viejo cada mañana (calendario en pantalla) | Solo envejece los días que desea que se acaben; pista visible: 30 y 31 de enero, 58 años | _hkbUmis_n8 |
| 02/01/2027 | 2027-01-undo-button | Un botón deshace los últimos 10 segundos (rebobinado rojo en pantalla) | Quien tiene otro botón lo recuerda todo: June (azul). Comedia romántica; se repite «You too» y acaba con el pato | 9CqKUUqipFU |
| 03/01/2027 | 2027-01-how-much-they-like-you | Un número sobre cada cabeza: cuánto te aprecian | Tu propio número está en el espejo desde el principio (61, 38, 17, 3); Kowalski pasa de 12 a 13 | E-2iP0kwAlo |
