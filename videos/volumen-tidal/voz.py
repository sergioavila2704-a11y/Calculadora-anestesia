#!/usr/bin/env python3
"""Genera assets/voz.mp3 y palabras.json con ElevenLabs. Uso: python3 voz.py
La clave NO se guarda aqui: va en Network secrets del entorno (host api.elevenlabs.io, header xi-api-key)
o en la variable ELEVENLABS_API_KEY."""
import array, base64, json, os, pathlib, subprocess, sys, urllib.error, urllib.request
D = pathlib.Path(__file__).parent
VOZ = os.environ.get("VOZ", "bIHbv24MWmeRgasZH58o")   # Will. Alternativa: Liam TX3LPaxmHKxFdv7VOQHJ
# una lista por frase; cada elemento = una palabra del subtitulo tal como se pronuncia
G = [s.split("|") for s in [
 "¿Sabías|que|el|volumen|tidal|NO|se|calcula|con|el|peso|real?",
 "Los|pulmones|no|crecen|con|los|kilos:|¡dependen|de|la|estatura!",
 "Una|mujer|de|ciento sesenta y cinco|centímetros|tiene|un|peso|predicho|de|cincuenta y siete|kilos.",
 "Multiplícalo|por|seis|a|ocho|mililitros|por|kilo:",
 "de|trescientos cuarenta y dos,|a|cuatrocientos cincuenta y seis|mililitros.",
 "Con|sus|noventa y cinco|kilos|reales,|¡le|darías|hasta|setecientos sesenta!",
 "Y|esta|es|solo|una|de|las|dieciséis|herramientas|de|Anestesi App.",
 "El|link|está|en|mi|perfil,|y|sígueme|para|más|contenido."]]
texto = " ".join(" ".join(g) for g in G)
req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOZ}/with-timestamps?output_format=mp3_44100_128",
  json.dumps(dict(text=texto, model_id="eleven_multilingual_v2", voice_settings=dict(stability=.42, similarity_boost=.8, style=.3, use_speaker_boost=True, speed=1.08))).encode(),
  {"content-type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "del-entorno")})
try: r = json.load(urllib.request.urlopen(req, timeout=90))
except urllib.error.HTTPError as e: sys.exit(f"ElevenLabs {e.code}: {e.read()[:300]}")
al = r["alignment"]; assert "".join(al["characters"]) == texto
ini, fin, p, out, INI = al["character_start_times_seconds"], al["character_end_times_seconds"], 0, [], .1
for g in G:
    f = []
    for w in g:
        f.append([w, round(ini[p] + INI, 3)]); p += len(w) + 1
    out.append(f)
# recorta los silencios largos para que el ritmo sea agil
PAUSA, SR = .38, 44100
pcm = array.array("h", subprocess.run(["ffmpeg","-v","error","-i","-","-f","s16le","-ac","1","-ar",str(SR),"-"], input=base64.b64decode(r["audio_base64"]), stdout=subprocess.PIPE, check=True).stdout)
B = SR // 100; bajo = [max(map(abs, pcm[i:i+B])) < 500 for i in range(0, len(pcm), B)]
cortes, i = [], 0
while i < len(bajo):
    j = i
    while j < len(bajo) and bajo[j]: j += 1
    if j - i > PAUSA * 100 and i: cortes.append((i / 100 + PAUSA / 2, j / 100 - PAUSA / 2))
    i = max(j, i + 1)
def q(t):                                            # tiempo original -> tiempo recortado
    return t - sum(max(0, min(t, b) - a) for a, b in cortes)
for f in out:
    for w in f: w[1] = round(q(w[1] - INI) + INI, 3)
nuevo, a0 = array.array("h"), 0
for a, b in cortes: nuevo += pcm[int(a0 * SR):int(a * SR)]; a0 = b
nuevo += pcm[int(a0 * SR):]
fin = [q(fin[-1])]
dur = round(fin[-1] + INI, 3)
json.dump(dict(voz=VOZ, fin_voz=dur, frases=out), open(D / "palabras.json", "w"), ensure_ascii=False, indent=1)
subprocess.run(["ffmpeg","-v","error","-y","-f","s16le","-ac","1","-ar",str(SR),"-i","-","-af",f"adelay={int(INI*1000)}:all=1,highpass=f=70,loudnorm=I=-15:TP=-1.5:LRA=7","-ar","48000","-ac","2","-b:a","192k",str(D/"assets/voz.mp3")], input=nuevo.tobytes(), check=True)
print("voz lista,", dur, "s")
