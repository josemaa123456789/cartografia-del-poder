#!/usr/bin/env python3
"""Voz del canal (gratis, local): Chatterbox Multilingual (Resemble AI, licencia MIT).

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
            if extra < 2:
                break
            print(f"  intento {k + 1}: {extra} palabras de más («{oido_txt[-80:]}»); se repite", flush=True)
        if mejor[0] >= 2:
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


if __name__ == "__main__":
    asegurar_entorno()
    main(sys.argv[1])
