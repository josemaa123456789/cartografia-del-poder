"""Compara Chatterbox Multilingual v2 (producción), v3 y el paquete es-es (España).
Mismo texto, mismas semillas, sin reintentos: mide estabilidad en bruto.
Se ejecuta con el python de ~/.cache/cp-voz-v3."""
import json, os, shutil, sys, time
from pathlib import Path
sys.path.insert(0, "scripts")
import torch, soundfile as sf, torchaudio
_c = torch.load
torch.load = lambda *a, **k: _c(*a, **{**k, "map_location": "cpu"})
from huggingface_hub import snapshot_download
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
from faster_whisper import WhisperModel
import voz  # trozos, palabras_de_mas, leer_como

torch.set_num_threads(int(os.environ.get("CP_HILOS", "2")))
OUT = Path("pruebas/voz-v3")
texto = (OUT / "texto.txt").read_text(encoding="utf-8")
bloques = voz.trozos(texto)
oido = WhisperModel("small", device="cpu", compute_type="int8")

base = Path(snapshot_download("ResembleAI/chatterbox", allow_patterns=[
    "ve.pt", "t3_mtl23ls_v2.safetensors", "t3_mtl23ls_v3.safetensors", "s3gen.pt",
    "grapheme_mtl_merged_expanded_v1.json", "conds.pt", "Cangjie5_TC.json"]))
pack = Path(snapshot_download("ResembleAI/Chatterbox-Multilingual-es-es"))
info = {"pack_files": sorted(str(p.relative_to(pack)) for p in pack.rglob("*") if p.is_file())}
print("Paquete es-es:", info["pack_files"], flush=True)
print((pack / "README.md").read_text()[:6000], flush=True)
info["readme"] = (pack / "README.md").read_text()[:6000]

# Directorio combinado para el paquete es-es: base + archivos del paquete (los del paquete mandan)
comb = Path("/tmp/es-es"); comb.mkdir(exist_ok=True)
for p in base.iterdir(): shutil.copy(p, comb / p.name)
t3_pack = None
for p in pack.rglob("*"):
    if p.is_file() and not p.name.startswith(".") and p.suffix in (".safetensors", ".pt", ".json"):
        shutil.copy(p, comb / p.name)
        if p.suffix == ".safetensors" and "t3" in p.name.lower(): t3_pack = p.name
if t3_pack is None:
    sts = [p.name for p in pack.rglob("*.safetensors")]
    t3_pack = sts[0] if sts else None
info["t3_pack"] = t3_pack

# es-es completo: su T3 y su decodificador s3gen_v3 (from_local carga siempre «s3gen.pt»)
comp = Path("/tmp/es-es-completo"); comp.mkdir(exist_ok=True)
for p in comb.iterdir(): shutil.copy(p, comp / p.name)
S3V3 = comb / "s3gen_v3.pt"
TODAS = {"v2_produccion": (base, "t3_mtl23ls_v2.safetensors"), "v3": (base, "t3_mtl23ls_v3.safetensors"),
         "es_es": (comb, t3_pack), "es_es_completo": (comp, t3_pack)}
SEM = int(os.environ.get("SEMILLA", "0"))
variantes = [(n + (f"_s{SEM}" if SEM else ""), *TODAS[n]) for n in os.environ.get("VARIANTES", "v2_produccion,v3,es_es").split(",")]

res = {}
for nombre, d, t3 in variantes:
    try:
        m = ChatterboxMultilingualTTS.from_local(d, torch.device("cpu"), t3_model=t3)
        if d == comp:   # decodificador V3 del paquete (le faltan búferes que se calculan solos: strict=False)
            r = m.s3gen.load_state_dict(torch.load(S3V3, map_location="cpu", weights_only=True), strict=False)
            print("s3gen_v3 cargado; faltan:", r.missing_keys, "sobran:", r.unexpected_keys[:5], flush=True)
    except Exception as e:
        print(nombre, "ERROR al cargar:", repr(e), flush=True); res[nombre] = {"error": repr(e)}; continue
    partes, extras, t0 = [], [], time.time()
    for n, (b, pausa) in enumerate(bloques, 1):
        torch.manual_seed(1000 * n + SEM)
        wav = m.generate(voz.leer_como(b), language_id="es", exaggeration=0.4, cfg_weight=0.5)
        w16 = torchaudio.functional.resample(wav, m.sr, 16000)[0].numpy().astype("float32")
        o = " ".join(s.text.strip() for s in oido.transcribe(w16, language="es")[0])
        extras.append(voz.palabras_de_mas(b, o))
        partes += [wav, torch.zeros(1, int(m.sr * pausa))]
    calc = time.time() - t0
    audio = torch.cat(partes, dim=1)[0].numpy()
    sf.write(f"/tmp/{nombre}.wav", audio, m.sr)
    os.system(f"ffmpeg -v error -y -i /tmp/{nombre}.wav -af loudnorm=I=-16:TP=-1.5 -ar 44100 -b:a 160k {OUT}/{nombre}.mp3")
    a16 = torchaudio.functional.resample(torch.tensor(audio)[None], m.sr, 16000)[0].numpy()
    trans = " ".join(s.text.strip() for s in oido.transcribe(a16, language="es")[0])
    dur = len(audio) / m.sr
    res[nombre] = {"segundos_audio": round(dur, 1), "segundos_calculo": round(calc), "rtf": round(calc / dur, 1),
                   "palabras_de_mas_por_bloque": extras, "transcripcion": trans}
    print(nombre, json.dumps(res[nombre], ensure_ascii=False), flush=True)
    del m
info["resultados"] = res
(OUT / f"resultados{os.environ.get('SUFIJO', '')}.json").write_text(json.dumps(info, ensure_ascii=False, indent=1), encoding="utf-8")
