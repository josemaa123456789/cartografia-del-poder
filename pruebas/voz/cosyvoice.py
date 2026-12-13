"""Prueba (no es parte de la producción): lee el mismo párrafo con Fun-CosyVoice3-0.5B,
clonando como referencia una frase corta generada por Chatterbox (misma voz de partida)."""
import json, re, sys
from pathlib import Path
sys.path.insert(0, "CosyVoice"); sys.path.insert(0, "CosyVoice/third_party/Matcha-TTS")
import torch, torchaudio, soundfile as sf
from cosyvoice.cli.cosyvoice import AutoModel

base = Path(__file__).parent
tabla = {k: v for k, v in json.loads(Path("scripts/pronunciacion.json").read_text()).items() if not k.startswith("_")}
texto = " ".join((base / "chatterbox/narracion.txt").read_text().split())
for k, v in tabla.items():
    texto = re.sub(rf"(?<!\w){re.escape(k)}(?!\w)", v, texto)
ref_txt = (base / "referencia/narracion.txt").read_text().strip()
modelo = AutoModel(model_dir="pretrained_models/Fun-CosyVoice3-0.5B")
trozos = []
for frase in re.split(r"(?<=[.!?])\s+", texto):
    for r in modelo.inference_zero_shot(frase, "You are a helpful assistant.<|endofprompt|>" + ref_txt,
                                        str(base / "referencia/ref16k.wav"), stream=False):
        trozos.append(r["tts_speech"])
    trozos.append(torch.zeros(1, int(0.3 * modelo.sample_rate)))
sf.write(str(base / "cosyvoice_bruto.wav"), torch.cat(trozos, dim=1)[0].numpy(), modelo.sample_rate)  # torchaudio.save rompe con sox
