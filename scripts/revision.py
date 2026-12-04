#!/usr/bin/env python3
"""Transcribe el vídeo final para revisarlo: python3 scripts/revision.py videos/<carpeta>
Escribe videos/<carpeta>/transcripcion.txt (se compara con narracion.txt)."""
import os, subprocess, sys
from pathlib import Path
sys.path.insert(0, os.path.dirname(__file__))
import voz
voz.asegurar_entorno()
import soundfile as sf
from faster_whisper import WhisperModel
c = Path(sys.argv[1])
w = c / "rev16k.wav"
subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", str(c / "video.mp4"), "-ar", "16000", "-ac", "1", str(w)])
a, _ = sf.read(str(w), dtype="float32")
texto = " ".join(s.text.strip() for s in WhisperModel("small", device="cpu", compute_type="int8").transcribe(a, language="es")[0])
(c / "transcripcion.txt").write_text(texto + "\n", encoding="utf-8")
w.unlink()
print(texto)
