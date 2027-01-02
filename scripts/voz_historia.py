#!/usr/bin/env python3
"""Banda sonora de una historia animada: voces, efectos y música con ElevenLabs, mezcla y tiempos.

    python3 scripts/voz_historia.py videos/<carpeta>      (necesita ELEVENLABS_API_KEY, ffmpeg y numpy)

Lee historia.json y deja en remotion/src/historia/datos los datos del vídeo (historia.json y tiempos.json) y la
mezcla en remotion/out/historia.m4a. Cada petición se guarda en ~/.cache/historia por su contenido: al repetir solo
se paga lo que ha cambiado. Si falla un efecto se usa uno sintético (efectos_historia.py); si falla la música se usa la de musica/.
"""
import base64, hashlib, json, os, re, subprocess, sys, tempfile, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from efectos_historia import crear
from voz import _api, alinear, leer_como, palabras_de_alineacion

R = Path(__file__).resolve().parent.parent
CACHE = Path.home() / ".cache/historia"
SR = 44100
VOCES = {"N": "nMPrFLO7QElx9wTR0JGo", "leo": "jtfxplhZxnBzQICVwoQn", "abuela": "9oWKy782oltLmeuOUdq7", "dani": "VS8EG6AwAt596OVil44L",
         "padre": "9ZO1spxvhrxOOrY16KSJ", "marta": "xIAbv0BYZ5cojoDC3CXk", "samir": "D7rf5jjPtCG7EXnAX032", "delegado": "iQXWnPwmu2KxbSS9c8R6",
         "madre": "CAUZuxZlJAKTgeXNvW7T"}
MODELOS = ["eleven_v4", "eleven_v3", "eleven_multilingual_v2"]
EFECTOS = {  # nombre: (descripción, segundos, en bucle)
    "alarma": ("Old bedside alarm clock ringing loudly, cartoon", 3, False), "golpe": ("Hand slaps an alarm clock, short thump and clatter, cartoon", 1, False),
    "impacto": ("Deep cinematic dramatic hit, short", 2, False), "impacto_comico": ("Short comedic rimshot drum sting", 1.5, False),
    "frenazo": ("Vinyl record scratch stop, comedic", 1, False), "globo": ("Soft cartoon bubble pop, very short", 0.5, False),
    "cartel": ("Quick cartoon whoosh ending in a soft pop, title appears", 0.8, False), "papel": ("Notebook opening, paper page turn, close", 1, False),
    "lapiz": ("Pencil writing quickly on paper, close", 1.2, False), "tachar": ("Single fast pen strike-through on paper", 0.5, False),
    "movil": ("Smartphone swipe whoosh, soft", 0.7, False), "acierto": ("Bright happy success chime, short", 1.2, False),
    "calle": ("Calm city street ambience, daytime, distant traffic", 10, True), "plancha": ("Kebab shop ambience, meat sizzling on a grill", 10, True),
    "oficina": ("Quiet office ambience, soft keyboards", 10, True), "risas": ("Two men chuckling in an office", 3, False),
    "murmullo": ("Diplomatic conference hall, low crowd murmur", 10, True), "aplausos": ("Conference audience applause and cheering", 8, False),
    "lluvia": ("Steady soft rain on grass and umbrellas, somber", 10, True), "caja": ("Cash register cha-ching, bright cartoon", 1.2, False), "tos": ("Man coughing and sniffling, sick, comedic", 2, False), "helicoptero": ("Helicopter flying overhead with excited street crowd", 8, True), "fiesta": ("Group of friends suddenly shouting surprise at a birthday party, party horns, cheering", 3, False), "puerta": ("House front door opens with keys jingling", 2, False), "parque": ("Park in late afternoon, birds, light breeze", 10, True),
    "sube": ("Cheerful video game points going up, short rising chime", 0.9, False), "baja": ("Video game points dropping, short falling tone", 0.9, False), "ladrido": ("Small happy dog barking twice, cartoon", 1, False), "grifo": ("Bathroom tap running quietly", 8, True),
    "rebobina": ("Cassette tape rewinding very fast, squeaky whir, ends with a click", 1.2, False), "boton": ("Big plastic arcade button pressed once, satisfying click", 0.5, False), "pato": ("Single duck quack, comedic", 0.7, False), "chapoteo": ("Small object splashing into a river, single plop", 1, False), "cafeteria": ("Cozy coffee shop ambience, soft chatter, espresso machine", 10, True), "plato": ("Ceramic plate shattering on a restaurant floor", 1.3, False),
    "fuegos": ("Fireworks bursting in the distance, cheerful party outside", 8, True), "bar": ("Quiet cozy bar ambience, low chatter, glasses", 10, True), "crujido": ("Back and joints cracking loudly, comedic", 1.2, False), "ding": ("Waiting room number call ding dong", 1.5, False),
    "copa": ("Spoon tapping a champagne glass three times to call for attention, clean", 1.5, False), "llaman": ("Three gentle knocks on a wooden door", 1.2, False), "tic": ("Digital counter ticking down quickly, soft clicks, game show", 1.4, False), "boda": ("Garden wedding evening ambience, soft chatter, crickets, glasses", 10, True),
    "bici": ("Bicycle rolling, freewheel clicking", 7, False), "ronquido": ("Man snoring once, comedic", 2.5, False),
    "super": ("Supermarket ambience, checkout beeps, shopping carts", 10, True), "telefono": ("Mobile phone vibrating on a table", 2, False),
    "reloj_pared": ("Slow wall clock ticking in a quiet room", 10, True), "interruptor": ("Light switch click, close", 0.5, False)}
MUSICA = {"comedia": ("Playful quirky comedy underscore for an animated story, pizzicato strings, light upright bass, marimba, finger snaps, 105 BPM, steady, no drops, instrumental", 150000, "Dyalla_-_Bodega_Cat_Loop.mp3"),
          "emotiva": ("Tender intimate emotional underscore for an animated story about memory and a grandmother, soft felt piano, warm strings entering slowly, hopeful, 70 BPM, instrumental", 150000, "Dan_Henig_-_Eternal_Garden.mp3")}


def guardado(clave, crear, ext):
    CACHE.mkdir(parents=True, exist_ok=True)
    f = CACHE / f"{hashlib.sha1(json.dumps(clave, ensure_ascii=False, sort_keys=True).encode()).hexdigest()}.{ext}"
    if not f.exists():
        datos = crear(); tmp = f.with_suffix(".tmp"); tmp.write_bytes(datos); tmp.rename(f)
    return f


def pedir_audio(ruta, cuerpo):
    req = urllib.request.Request("https://api.elevenlabs.io" + ruta, data=json.dumps(cuerpo).encode(), method="POST",
                                 headers={"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            print(f"  {ruta}: {r.headers.get('character-cost', '?')} créditos", flush=True); return r.read()
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{e.code}: {e.read().decode(errors='replace')[:250]}")


def onda(f):
    b = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"])
    return np.frombuffer(b, "<f4").reshape(-1, 2)


IDIOMA = "es"


def locutar(i, frase, previa, modelo):
    q, txt = frase[0], frase[1]
    d = frase[3] if len(frase) > 3 else {}
    lee = d.get("lee", txt)
    if IDIOMA == "es": lee = leer_como(lee)
    if d.get("tono") and modelo != "eleven_multilingual_v2":
        lee = d["tono"] + " " + lee
    cuerpo = {"text": lee, "model_id": modelo, "seed": 77, "voice_settings": {"stability": 0.5, "similarity_boost": 0.75}}
    if modelo != "eleven_multilingual_v2":
        cuerpo["language_code"] = d.get("idioma", IDIOMA)
    else:
        cuerpo["previous_text"] = previa
    ruta = f"/v1/text-to-speech/{VOCES[q]}/with-timestamps?output_format=mp3_44100_128"
    r = json.loads(guardado([ruta, cuerpo], lambda: json.dumps(_api("POST", ruta, cuerpo)).encode(), "json").read_text())
    f = Path(tempfile.mkdtemp()) / "a.mp3"; f.write_bytes(base64.b64decode(r["audio_base64"])); x = onda(f).mean(1)
    # quita el silencio de los extremos (umbral respecto al pico)
    env = np.convolve(np.abs(x), np.ones(441) / 441, "same"); oye = np.where(env > env.max() * 0.03)[0]
    a, b = max(0, oye[0] - 1300), min(len(x), oye[-1] + 4400)
    al = r.get("alignment") or r["normalized_alignment"]
    oidas = palabras_de_alineacion(al, -a / SR)
    prof, limpias = 0, []   # fuera las etiquetas [así], también si tienen varias palabras
    for w in oidas:
        if w[0].startswith("["): prof = 1
        if not prof: limpias.append(w)
        if "]" in w[0]: prof = 0
    guion = txt.split(); dur = (b - a) / SR
    if d.get("lee"):
        p = [[j * dur / len(guion), (j + 1) * dur / len(guion)] for j in range(len(guion))]
    else:
        p = [[max(0, w["s"]), min(dur, w["e"])] for w in alinear(guion, limpias)]
    x = x[a:b].copy(); n = 220; x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    nivel = np.sqrt(np.mean(x[np.abs(x) > 0.01] ** 2)); x *= min(0.13 / nivel, 0.95 / np.abs(x).max())
    return x, p


def main(carpeta):
    global IDIOMA
    h = json.loads((R / carpeta / "historia.json").read_text(encoding="utf-8"))
    IDIOMA = h.get("idioma", "es"); VOCES.update(h.get("voces", {}))   # cada historia puede traer su idioma y sus voces
    frases = [f for p in h["planos"] for f in p["n"]]
    modelo = None
    for m in MODELOS:   # el primero que acepte la cuenta
        try:
            locutar(0, frases[0], "", m); modelo = m; break
        except Exception as e:
            print(f"AVISO {m}: {str(e)[:200]}", flush=True)
    if not modelo:
        sys.exit("No hay ningún modelo de voz disponible")
    print("Modelo de voz:", modelo, flush=True)
    with ThreadPoolExecutor(4) as ex:
        voces = list(ex.map(lambda i: locutar(i, frases[i], frases[i - 1][1][-100:] if i else "", modelo), range(len(frases))))
    # --- tiempos
    t, k, F, planos = 0.5, 0, [], []
    for p in h["planos"]:
        i0 = k
        for f in p["n"]:
            x, w = voces[k]; d = len(x) / SR
            F.append(dict(q=f[0], txt=f[1], s=round(t, 3), e=round(t + d, 3), p=[[round(t + a, 3), round(t + b, 3)] for a, b in w]))
            t += d + 0.16 + (f[2] if len(f) > 2 else 0); k += 1
        t += 0.22; planos.append((i0, len(p["n"])))
    total = F[-1]["e"] + 5   # COLA de motor.jsx
    N = int(total * SR); voz = np.zeros(N); efec = np.zeros((N, 2)); mus = np.zeros((N, 2))
    for f, (x, _) in zip(F, voces):
        a = int(f["s"] * SR); voz[a:a + len(x)] += x[:N - a]
    def cuando(l, i):
        i0, n = planos[i]; j = min(int(l), n - 1); f = F[i0 + j]; return f["s"] + (l - j) * (f["e"] - f["s"])
    ini = [0 if i == 0 else F[planos[i][0]]["s"] - 0.2 for i in range(len(planos))] + [total]
    # --- efectos
    pistas = []
    for i, p in enumerate(h["planos"]):
        for n, l, v, *d in p.get("s", []):
            s = ini[i] if l == 0 else cuando(l, i)
            pistas.append((n, s, v, min(d[0], ini[i + 1] - s) if d and EFECTOS[n][2] else (d[0] if d else None)))
        for o in p.get("o", []):
            s = cuando(o["l"], i) if o.get("l") else ini[i]
            if o["t"] in ("globo", "cartel"): pistas.append((o["t"], s, 0.3, None))
            if o["t"] == "movil": pistas.append(("movil", s, 0.4, None))
            if o["t"] == "cuaderno":
                pistas.append(("papel", s, 0.5, None))
                for ln in o["lineas"]:
                    pistas.append(("lapiz", cuando(ln["l"], i), 0.3, 0.9))
                    if "tacha" in ln: pistas.append(("tachar", cuando(ln["tacha"], i), 0.4, None))
    sonidos = {}
    def efecto(n):
        txt, d, bucle = EFECTOS[n]; c = dict(text=txt, duration_seconds=d, loop=bucle, prompt_influence=0.5, model_id="eleven_text_to_sound_v3")
        try:
            x = onda(guardado(["sfx", c], lambda: pedir_audio("/v1/sound-generation", c), "mp3")); return n, x / (np.abs(x).max() + 1e-6) * 0.6
        except Exception as e:
            x = crear(n); print(f"AVISO efecto {n} ({'sintético' if x is not None else 'se omite'}): {str(e)[:110]}", flush=True)
            return n, None if x is None else np.stack([x, x], 1) / (np.abs(x).max() + 1e-6) * 0.6
    with ThreadPoolExecutor(3) as ex:
        sonidos = dict(ex.map(efecto, sorted({x[0] for x in pistas})))
    for n, s, v, d in pistas:
        x = sonidos[n]
        if x is None: continue
        if d:
            m = int(d * SR); x = np.tile(x, (m // len(x) + 1, 1))[:m]
        x = x * v; r = min(len(x) // 3, int(0.3 * SR if d else 0.02 * SR)); x[-r:] *= np.linspace(1, 0, r)[:, None]
        if EFECTOS[n][2]: x[:r] *= np.linspace(0, 1, r)[:, None]
        a = int(s * SR); x = x[:max(0, N - a)]; efec[a:a + len(x)] += x
    # --- música por tramos, con fundido entre uno y otro
    tramos = []
    for i, p in enumerate(h["planos"]):
        if tramos and tramos[-1][0] == p["musica"]: tramos[-1][2] = ini[i + 1]
        else: tramos.append([p["musica"], ini[i], ini[i + 1]])
    pos = {}
    for n in dict.fromkeys(x[0] for x in tramos):
        txt, ms, plan_b = MUSICA[n]; c = dict(prompt=txt, music_length_ms=ms, model_id="music_v2_5", force_instrumental=True)
        try:
            m = onda(guardado(["musica", c], lambda: pedir_audio("/v1/music", c), "mp3"))
        except Exception as e:
            print(f"AVISO música {n}: {str(e)[:200]}; se usa {plan_b}", flush=True); m = onda(R / "musica" / plan_b)
        m = m * (0.12 / np.sqrt(np.mean(m ** 2)))
        for q, a, b in tramos:
            if q != n: continue
            L = int((b - a + 0.8) * SR); o = pos.get(n, 0); idx = (np.arange(L) + o) % len(m); pos[n] = o + L
            x = m[idx].copy(); r = int(0.8 * SR); x[:r] *= np.linspace(0, 1, r)[:, None]; x[-r:] *= np.linspace(1, 0, r)[:, None]
            s = int(a * SR); x = x[:N - s]; mus[s:s + len(x)] += x
    # la música baja cuando alguien habla
    paso = 441; e = np.abs(voz[:N // paso * paso]).reshape(-1, paso).max(1) > 0.02; g, v = np.zeros(len(e)), 1.0
    for j, hay in enumerate(e):
        v += ((0.36 if hay else 0.9) - v) * (0.12 if hay else 0.02); g[j] = v
    g = np.interp(np.arange(N) / paso, np.arange(len(g)), g)[:, None]
    fin = np.ones(N); r = int(2.5 * SR); fin[-r:] = np.linspace(1, 0, r)
    mezcla = (voz[:, None] + efec * 0.7 + mus * g) * fin[:, None]; mezcla *= 0.9 / np.abs(mezcla).max()
    out = R / "remotion/out"; out.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", "-af", "loudnorm=I=-14:TP=-1:LRA=11",
                    "-ar", "48000", "-c:a", "aac", "-b:a", "192k", str(out / "historia.m4a")], input=mezcla.astype("<f4").tobytes(), check=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "1", "-ar", str(SR), "-i", "-", "-ar", "16000", str(out / "voz.wav")],
                   input=voz.astype("<f4").tobytes(), check=True)   # solo para revisar
    D = R / "remotion/src/historia/datos"; D.mkdir(parents=True, exist_ok=True)
    (D / "historia.json").write_text(json.dumps(h, ensure_ascii=False)); (D / "tiempos.json").write_text(json.dumps(dict(frases=F), ensure_ascii=False))
    pal = sum(len(f["txt"].split()) for f in F); hab = sum(len(x) for x, _ in voces) / SR
    print(f"Duración {total:.1f} s · {pal / hab * 60:.0f} palabras/min hablando · efectos {sum(x is not None for x in sonidos.values())}/{len(sonidos)}")


if __name__ == "__main__":
    main(sys.argv[1])
