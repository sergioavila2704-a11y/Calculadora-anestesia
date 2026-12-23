#!/usr/bin/env python3
"""Voz de ElevenLabs para un video: python3 motor/voz.py tubo
La clave NO se guarda aqui: va en Network secrets (host api.elevenlabs.io, header xi-api-key) o en ELEVENLABS_API_KEY."""
import array, base64, json, os, pathlib, subprocess, sys, urllib.error, urllib.request
sys.path.insert(0, str(pathlib.Path(__file__).parent)); from guion import leer
D = pathlib.Path(__file__).parent.parent / sys.argv[1]
VOZ = os.environ.get("VOZ", "TX3LPaxmHKxFdv7VOQHJ")                 # Liam. Alternativa: Will bIHbv24MWmeRgasZH58o
MODELO = os.environ.get("MODELO", "eleven_v3")
RITMO, PAUSA, SR, INI = float(os.environ.get("RITMO", "1.0")), .34, 44100, .1
F = leer(D / "guion.txt"); texto, pos = "", []
for f in F:
    if f["tono"] and MODELO == "eleven_v3": texto += f["tono"] + " "
    for b in f["bloques"]:
        for w in b: pos.append((w, len(texto))); texto += w["dic"] + " "
texto = texto.strip()
if "--ver" in sys.argv: print(len(texto), texto); sys.exit()
ajustes = dict(stability=.5, similarity_boost=.8, use_speaker_boost=True) | ({} if MODELO == "eleven_v3" else dict(style=.35, speed=1.08))
req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOZ}/with-timestamps?output_format=mp3_44100_128",
  json.dumps(dict(text=texto, model_id=MODELO, voice_settings=ajustes, seed=int(os.environ.get("SEMILLA", "7")), **(dict(language_code="es") if MODELO == "eleven_v3" else {}))).encode(),
  {"content-type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "del-entorno")})
try: r = json.load(urllib.request.urlopen(req, timeout=110))
except urllib.error.HTTPError as e: sys.exit(f"ElevenLabs {e.code}: {e.read()[:300]}")
al = r["alignment"]; c = "".join(al["characters"]); assert c == texto, (c[:80], texto[:80])
ini = al["character_start_times_seconds"]
pcm = array.array("h", subprocess.run(["ffmpeg","-v","error","-i","-","-af",f"atempo={RITMO}","-f","s16le","-ac","1","-ar",str(SR),"-"], input=base64.b64decode(r["audio_base64"]), stdout=subprocess.PIPE, check=True).stdout)
B = SR // 100; bajo = [max(map(abs, pcm[i:i+B])) < 450 for i in range(0, len(pcm), B)]
cortes, i = [], 0
while i < len(bajo):                                               # recorta silencios largos
    j = i
    while j < len(bajo) and bajo[j]: j += 1
    if i == 0 and j > 4: cortes.append((0, j / 100 - .04))
    elif j == len(bajo) and j - i > 20: cortes.append((i / 100 + .2, j / 100))
    elif j - i > PAUSA * 100: cortes.append((i / 100 + PAUSA / 2, j / 100 - PAUSA / 2))
    i = max(j, i + 1)
q = lambda t: t - sum(max(0, min(t, b) - a) for a, b in cortes)
sal, a0 = array.array("h"), 0
for a, b in cortes: sal += pcm[int(a0 * SR):int(a * SR)]; a0 = b
sal += pcm[int(a0 * SR):]
T = [round(q(ini[p] / RITMO) + INI, 3) for _, p in pos]
json.dump(dict(voz=VOZ, modelo=MODELO, fin=round(len(sal) / SR + INI, 3), t=T), open(D / "palabras.json", "w"))
subprocess.run(["ffmpeg","-v","error","-y","-f","s16le","-ac","1","-ar",str(SR),"-i","-","-af",f"adelay={int(INI*1000)}:all=1,highpass=f=70,loudnorm=I=-15:TP=-1.5:LRA=8","-ar","48000","-ac","2","-b:a","192k",str(D / "voz.mp3")], input=sal.tobytes(), check=True)
print(sys.argv[1], "voz", round(len(sal) / SR, 1), "s, original", round(len(pcm) / SR, 1))
