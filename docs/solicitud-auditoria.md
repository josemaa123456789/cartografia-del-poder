# Solicitud de auditoría de la API de YouTube (borrador para enviar)

**Formulario:** «YouTube API Services – Audit and Quota Extension Form»
(support.google.com/youtube/contact/yt_api_form). Se envía con la cuenta de Google del canal.

Los nombres de los campos pueden variar; usa la respuesta del apartado que más se parezca.

## Datos de la organización y del proyecto
- **Organization / Nombre:** Cartografía del Poder (canal de YouTube, uso propio)
- **Organization website:** https://www.criticalmeridian.com (la misma que figura en la pantalla de consentimiento)
- **Contact email:** el correo del canal
- **Google Cloud project number:** Google Cloud → selector de proyecto → `cartografia-del-poder` → «Número de proyecto» (12 dígitos)
- **Project ID:** `cartografia-del-poder`
- **API client name:** Cartografía del Poder - subidas

## Tipo de solicitud
- Marcar: **Audit / Auditoría de cumplimiento** (para levantar la restricción de vídeos privados de proyectos no verificados).
- Cuota: **no se solicita ampliación** (el uso cabe en la cuota por defecto).

## Descripción del uso (copiar y pegar)
> This is an internal, single-user tool owned by the channel owner. It is not distributed to third parties and has no end users other than the owner of the channel "Cartografía del Poder".
>
> The tool uploads the channel's own original videos (geopolitical explainers made with animated maps and data) using videos.insert, sets the thumbnail with thumbnails.set, adds videos to the channel's own playlists with playlistItems.insert, and updates the channel's own banner and description with channelBanners.insert and channels.update. Uploads run from a private GitHub Actions workflow authenticated with OAuth 2.0 (offline refresh token) for the owner's account only.
>
> No YouTube data from other users or channels is collected, stored, displayed or shared. The tool does not read analytics, comments or any third-party data. All uploaded videos declare synthetic/AI-generated media through status.containsSyntheticMedia and their descriptions disclose AI production and list sources.

## Preguntas habituales
- **¿La aplicación es pública?** No. Uso interno de un único canal.
- **¿Cuántos usuarios?** Uno (el propietario del canal).
- **¿Qué datos almacenas?** Ninguno de YouTube. Solo el token de acceso del propio propietario, guardado como secreto cifrado del repositorio.
- **¿Muestras datos de YouTube a terceros?** No.
- **Enlace a la política de privacidad:** https://www.criticalmeridian.com/privacidad
- **Capturas o vídeo de demostración:** si los piden, adjuntar una captura de la acción «Subir a YouTube» en GitHub (ejecución correcta) y del vídeo subido en YouTube Studio.

## Después de enviarlo
Google suele contestar por correo en unas semanas y puede pedir aclaraciones. Hasta la aprobación, los vídeos subidos por la API quedan en privado y hay que pasarlos a público desde YouTube Studio.
