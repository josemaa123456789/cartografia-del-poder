#!/usr/bin/env python3
"""Voz del canal.

- Con ELEVENLABS_API_KEY: ElevenLabs (de pago). Voz ELEVENLABS_VOICE_ID (por defecto «Nico - History &
  Documentary», España), modelo CP_ELEVEN_MODELO (por defecto eleven_multilingual_v2). Los tiempos de cada
  palabra salen de la propia API (with-timestamps): no hace falta Whisper ni PyTorch.
- Sin clave (o si ElevenLabs falla): Chatterbox Multilingual (Resemble AI, licencia MIT), gratis y local.

Uso:
    python3 scripts/voz.py videos/<carpeta>/narracion.txt

Genera en la misma carpeta:
    narracion.mp3   voz normalizada (-16 LUFS)
    palabras.json   [{"t": palabra, "s": inicio, "e": fin}] para los subtítulos

La primera vez crea un entorno propio en ~/.cache/cp-voz (unos minutos: descarga PyTorch
y el modelo). Va en CPU: cuenta unos 6 s de cálculo por cada segundo de audio.

Escribe los números con letras en narracion.txt ("veinte millones"). Para mostrarlos con
cifras en los subtítulos, añade el campo "d" en palabras.json después (p. ej. "20").
Una línea en blanco en el texto marca una pausa más larga (cambio de bloque).
"""
import json, os, re, subprocess, sys, difflib, unicodedata
from pathlib import Path

VENV = Path.home() / ".cache" / "cp-voz"
PY = VENV / "bin" / "python"
PAQUETES = ["chatterbox-tts==0.1.7", "setuptools<81", "faster-whisper", "soundfile"]


def asegurar_entorno():
    if Path(sys.prefix).resolve() == VENV.resolve():
        return
    if not PY.exists():
        print("Creando el entorno de voz (solo la primera vez)…", flush=True)
        subprocess.check_call([sys.executable, "-m", "venv", str(VENV)])
        if os.environ.get("CP_TORCH_CPU"):   # en GitHub Actions: PyTorch solo CPU (mucho más ligero)
            subprocess.check_call([str(PY), "-m", "pip", "install", "-q", "torch==2.6.0", "torchaudio==2.6.0",
                                   "--index-url", "https://download.pytorch.org/whl/cpu"])
        subprocess.check_call([str(PY), "-m", "pip", "install", "-q", *PAQUETES])
    env = {**os.environ, "HF_HUB_DISABLE_XET": "1", "TRANSFORMERS_VERBOSITY": "error"}
    os.execve(str(PY), [str(PY), os.path.abspath(sys.argv[0]), *sys.argv[1:]], env)


def trozos(texto, maximo=260):
    """Divide en bloques de frases completas; devuelve (bloque, pausa_después)."""
    out = []
    for parrafo in re.split(r"\n\s*\n", texto.strip()):
        frases = re.split(r"(?<=[.!?…])\s+", " ".join(parrafo.split()))
        actual = ""
        for f in frases:
            if actual and len(actual) + len(f) + 1 > maximo:
                out.append([actual, 0.25]); actual = f
            else:
                actual = (actual + " " + f).strip()
        if actual:
            out.append([actual, 0.25])
        if out:
            out[-1][1] = 0.45
    return out


def norm(p):
    p = unicodedata.normalize("NFD", p.lower())
    return "".join(c for c in p if c.isalnum() and unicodedata.category(c) != "Mn")


def tiempos(wav16, texto):
    """Marca de tiempo de cada palabra del guion (Whisper + alineación con el texto original)."""
    import soundfile as sf
    from faster_whisper import WhisperModel
    audio, _ = sf.read(wav16, dtype="float32")
    modelo = WhisperModel("small", device="cpu", compute_type="int8")
    segs, _ = modelo.transcribe(audio, language="es", word_timestamps=True)
    oidas = [w for s in segs for w in s.words]
    guion = texto.split()
    a = [norm(w) for w in guion]
    b = [norm(w.word) for w in oidas]
    res = [None] * len(guion)
    for blq in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blq.size):
            w = oidas[blq.b + k]
            res[blq.a + k] = [round(w.start, 2), round(w.end, 2)]
    # palabras no reconocidas: se reparten entre las vecinas
    i = 0
    while i < len(res):
        if res[i] is None:
            j = i
            while j < len(res) and res[j] is None:
                j += 1
            ini = res[i - 1][1] if i > 0 else 0.0
            fin = res[j][0] if j < len(res) else ini + 0.4 * (j - i)
            paso = (fin - ini) / (j - i)
            for k in range(i, j):
                res[k] = [round(ini + paso * (k - i), 2), round(ini + paso * (k - i + 1), 2)]
            i = j
        i += 1
    return [{"t": w, "s": s, "e": e} for w, (s, e) in zip(guion, res)]


def palabras_de_mas(texto, oido):
    """Palabras que Whisper oye y no están en el texto (ruido o «alucinaciones» de la voz).
    Las cifras («26%» por «veintiséis por ciento») no cuentan: Whisper las escribe con números."""
    a = [norm(w) for w in texto.split()]
    b = [norm(w) for w in oido.split()]
    b_letras = [not any(ch.isdigit() for ch in w) and w != "" for w in b]
    extra = 0
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
        if op in ("insert", "replace"):
            extra += max(0, sum(b_letras[j1:j2]) - (i2 - i1))
    return extra


def leer_como(texto):
    """Aplica scripts/pronunciacion.json: cambia solo lo que lee la voz, no los subtítulos."""
    ruta = Path(__file__).with_name("pronunciacion.json")
    if not ruta.exists():
        return texto
    tabla = {k: v for k, v in json.loads(ruta.read_text(encoding="utf-8")).items() if not k.startswith("_")}
    for palabra, lectura in tabla.items():
        texto = re.sub(rf"(?<!\w){re.escape(palabra)}(?!\w)", lectura, texto)
    return texto


def main(ruta_txt):
    import torch, torchaudio
    _carga = torch.load
    torch.load = lambda *a, **k: _carga(*a, **{**k, "map_location": "cpu"})
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS

    ruta = Path(ruta_txt).resolve()
    texto = ruta.read_text(encoding="utf-8")
    carpeta = ruta.parent
    modelo = ChatterboxMultilingualTTS.from_pretrained(device=torch.device("cpu"))
    from faster_whisper import WhisperModel
    oido = WhisperModel("small", device="cpu", compute_type="int8")
    intentos = int(os.environ.get("CP_VOZ_INTENTOS", "4"))
    partes, avisos = [], []
    bloques = trozos(texto)
    for n, (bloque, pausa) in enumerate(bloques, 1):
        print(f"Voz {n}/{len(bloques)}: {bloque[:60]}…", flush=True)
        mejor = None
        for k in range(intentos):
            # Chatterbox a veces añade al final de un bloque ruido que suena a palabras:
            # se escucha cada bloque con Whisper y se repite con otra semilla si sobra algo.
            torch.manual_seed(1000 * n + k)
            wav = modelo.generate(leer_como(bloque), language_id="es", exaggeration=0.4, cfg_weight=0.5)
            w16 = torchaudio.functional.resample(wav, modelo.sr, 16000)[0].numpy().astype("float32")
            oido_txt = " ".join(s.text.strip() for s in oido.transcribe(w16, language="es")[0])
            extra = palabras_de_mas(bloque, oido_txt)
            if mejor is None or extra < mejor[0]:
                mejor = (extra, wav, oido_txt)
            if extra < 1:
                break
            print(f"  intento {k + 1}: {extra} palabras de más («{oido_txt[-80:]}»); se repite", flush=True)
        if mejor[0] >= 1:
            avisos.append(f"bloque {n}: {mejor[0]} palabras de más tras {intentos} intentos: {mejor[2]}")
        partes += [mejor[1], torch.zeros(1, int(modelo.sr * pausa))]
    audio = torch.cat(partes, dim=1)
    bruto = carpeta / "narracion_bruta.wav"
    torchaudio.save(str(bruto), audio, modelo.sr)
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", str(bruto), "-af", "loudnorm=I=-16:TP=-1.5",
                           "-ar", "44100", str(carpeta / "narracion.mp3")])
    w16 = carpeta / "narracion_16k.wav"
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", str(carpeta / "narracion.mp3"), "-ar", "16000", "-ac", "1", str(w16)])
    palabras = tiempos(str(w16), " ".join(texto.split()))
    (carpeta / "palabras.json").write_text(json.dumps(palabras, ensure_ascii=False), encoding="utf-8")
    bruto.unlink(); w16.unlink()
    for a in avisos:
        print("AVISO voz:", a, flush=True)
    print(f"Listo: {carpeta / 'narracion.mp3'} ({palabras[-1]['e']:.1f} s, {len(palabras)} palabras)")


# ---------------------------------------------------------------- ElevenLabs
VOZ_ELEVEN = "FXn3GKRRt9FCEyTbrkaL"   # «Nico - History & Documentary» (es-ES), de la biblioteca de voces


def _api(metodo, ruta, cuerpo=None, intentos=4):
    import time, urllib.request, urllib.error
    url = "https://api.elevenlabs.io" + ruta
    datos = json.dumps(cuerpo).encode() if cuerpo is not None else None
    for k in range(intentos):
        req = urllib.request.Request(url, data=datos, method=metodo, headers={
            "xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json", "Accept": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                return json.load(r)
        except urllib.error.HTTPError as e:
            cuerpo_err = e.read().decode(errors="replace")[:400]
            if e.code in (429, 500, 502, 503, 504) and k + 1 < intentos:
                print(f"  ElevenLabs {e.code}, reintento en {5 * (k + 1)} s", flush=True); time.sleep(5 * (k + 1)); continue
            raise RuntimeError(f"ElevenLabs {e.code}: {cuerpo_err}")


def _asegurar_voz(voz):
    """Las voces de la biblioteca hay que añadirlas a «Mis voces» antes de usarlas por la API.

    Si la clave no tiene permiso para leer o añadir voces, se avisa y se intenta la locución igualmente."""
    try:
        _asegurar_voz_con_permiso(voz)
    except RuntimeError as e:
        if "missing_permissions" not in str(e) and "permission" not in str(e):
            raise
        print(f"AVISO voz: la clave de ElevenLabs no tiene permiso de voces ({str(e)[:120]}); "
              "se intenta la locución sin comprobar la voz", flush=True)


def _asegurar_voz_con_permiso(voz):
    try:
        _api("GET", f"/v1/voices/{voz}")
        return
    except RuntimeError as e:
        if "missing_permissions" in str(e):
            raise
    import urllib.parse
    lista = _api("GET", "/v1/shared-voices?" + urllib.parse.urlencode({"search": voz, "page_size": 10}))
    for v in lista.get("voices", []):
        if v.get("voice_id") == voz:
            _api("POST", f"/v1/voices/add/{v['public_owner_id']}/{voz}", {"new_name": v.get("name", "Narrador")[:40]})
            print(f"Voz añadida a la cuenta: {v.get('name')}", flush=True)
            return
    raise RuntimeError(f"La voz {voz} no está en la cuenta ni en la biblioteca")


def palabras_de_alineacion(al, desfase):
    """Agrupa la alineación por caracteres de ElevenLabs en palabras con inicio y fin."""
    out, cur, s, e = [], "", None, None
    for ch, a, b in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch.isspace():
            if cur:
                out.append((cur, s + desfase, e + desfase)); cur = ""
            continue
        if not cur:
            s = a
        cur += ch; e = b
    if cur:
        out.append((cur, s + desfase, e + desfase))
    return out


def alinear(guion, oidas):
    """Asigna a cada palabra del guion el tiempo de la palabra dicha que le corresponde (difflib) y
    reparte el resto entre las vecinas. oidas = [(palabra, inicio, fin)]."""
    a = [norm(w) for w in guion]
    b = [norm(w[0]) for w in oidas]
    res = [None] * len(guion)
    for blq in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blq.size):
            w = oidas[blq.b + k]
            res[blq.a + k] = [round(w[1], 2), round(w[2], 2)]
    i = 0
    while i < len(res):
        if res[i] is None:
            j = i
            while j < len(res) and res[j] is None:
                j += 1
            ini = res[i - 1][1] if i > 0 else 0.0
            fin = res[j][0] if j < len(res) else ini + 0.4 * (j - i)
            paso = (fin - ini) / (j - i)
            for k in range(i, j):
                res[k] = [round(ini + paso * (k - i), 2), round(ini + paso * (k - i + 1), 2)]
            i = j
        i += 1
    return [{"t": w, "s": s, "e": e} for w, (s, e) in zip(guion, res)]


def main_eleven(ruta_txt):
    import base64, tempfile
    ruta = Path(ruta_txt).resolve()
    texto = ruta.read_text(encoding="utf-8")
    carpeta = ruta.parent
    voz = os.environ.get("ELEVENLABS_VOICE_ID") or VOZ_ELEVEN
    modelo = os.environ.get("CP_ELEVEN_MODELO") or "eleven_multilingual_v2"
    ajustes = {"stability": float(os.environ.get("CP_ELEVEN_ESTABILIDAD", "0.45")), "similarity_boost": 0.75,
               "style": float(os.environ.get("CP_ELEVEN_ESTILO", "0.2")), "use_speaker_boost": True,
               "speed": float(os.environ.get("CP_ELEVEN_VELOCIDAD", "1.05"))}
    _asegurar_voz(voz)
    # Bloques más grandes que con Chatterbox: ElevenLabs mantiene bien la entonación, y previous/next_text la enlazan
    bloques = trozos(texto, maximo=int(os.environ.get("CP_ELEVEN_BLOQUE", "1200")))
    tmp = Path(tempfile.mkdtemp())
    lista, oidas, t0, ids = [], [], 0.0, []
    for n, (bloque, pausa) in enumerate(bloques, 1):
        print(f"Voz ElevenLabs {n}/{len(bloques)}: {bloque[:60]}…", flush=True)
        cuerpo = {"text": leer_como(bloque), "model_id": modelo, "voice_settings": ajustes, "seed": 1000 + n}
        if modelo != "eleven_multilingual_v2":
            cuerpo["language_code"] = "es"
        if n > 1:
            cuerpo["previous_text"] = leer_como(bloques[n - 2][0])[-300:]
        if n < len(bloques):
            cuerpo["next_text"] = leer_como(bloques[n][0])[:300]
        r = _api("POST", f"/v1/text-to-speech/{voz}/with-timestamps?output_format=mp3_44100_128", cuerpo)
        mp3 = tmp / f"b{n:03d}.mp3"; wav = tmp / f"b{n:03d}.wav"; sil = tmp / f"s{n:03d}.wav"
        mp3.write_bytes(base64.b64decode(r["audio_base64"]))
        subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", str(wav)])
        subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", f"{pausa}",
                               "-c:a", "pcm_s16le", str(sil)])
        oidas += palabras_de_alineacion(r.get("alignment") or r["normalized_alignment"], t0)
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(wav)]))
        t0 += dur + pausa
        lista += [f"file '{wav}'", f"file '{sil}'"]
    (tmp / "lista.txt").write_text("\n".join(lista) + "\n")
    bruto = tmp / "todo.wav"
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(tmp / "lista.txt"), "-c", "copy", str(bruto)])
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", str(bruto), "-af", "loudnorm=I=-16:TP=-1.5",
                           "-ar", "44100", str(carpeta / "narracion.mp3")])
    # El texto leído puede llevar cambios de pronunciacion.json: se alinea con el texto original del guion
    palabras = alinear(" ".join(texto.split()).split(), oidas)
    (carpeta / "palabras.json").write_text(json.dumps(palabras, ensure_ascii=False), encoding="utf-8")
    print(f"Listo (ElevenLabs, {modelo}): {carpeta / 'narracion.mp3'} ({palabras[-1]['e']:.1f} s, {len(palabras)} palabras)")


if __name__ == "__main__":
    if os.environ.get("ELEVENLABS_API_KEY") and Path(sys.prefix).resolve() != VENV.resolve():
        try:
            main_eleven(sys.argv[1])
            sys.exit(0)
        except Exception as e:   # sin créditos, voz mal puesta, caída de la API…: no se pierde el vídeo del día
            print(f"AVISO voz: ElevenLabs ha fallado ({e}); se usa Chatterbox", flush=True)
    asegurar_entorno()
    main(sys.argv[1])
