"""Ajusta la grabacion del iPhone a la voz y tapa contactos, perfiles y otras apps.
python3 iphone/pantalla.py grabacion.mp4  ->  iphone/pantalla.mp4   (la grabacion original no se guarda: tiene datos de otras personas)"""
import json, pathlib, subprocess, sys
import numpy as np
D = pathlib.Path(__file__).parent; sys.path.insert(0, str(D.parent / "motor")); from guion import leer
W, H, FPS = 384, 848, 30
w = [x for f in leer(D / "guion.txt") for b in f["bloques"] for x in b]; T = json.load(open(D / "palabras.json"))["t"]
A = {x["et"]: t for x, t in zip(w, T) if x["et"]}
# (segundo del video final, segundo de la grabacion, cuanto se reproduce antes de congelar, fundido de entrada)
P = [(0, 36, 0, 0), (A["iph"]+.75, 44.8, 0, .22), (A["uno"]-.2, 1, 0, .3), (A["lk"]+.5, 2.45, .75, 0),
     (A["puntos"]+.1, 4.15, .75, 0), (A["ext"]+.35, 6.8, .6, 0), (A["ext"]+1.0, 12, 0, .25),
     (A["ray"]+.3, 14.9, .7, 0), (A["comp"]+.25, 21, 0, .28), (A["mas"]-.05, 27, 0, .28), (A["ini"]+.4, 32, 0, .3),
     (A["agr"]+.2, 36, 0, .35), (A["una"]+.75, 44.8, 0, .22)]
TAPA = [(0, 2.8, 0, 280, 384, 36), (0, 2.8, 0, 374, 384, 214), (20, 25.3, 7, 484, 370, 108), (25.3, 30.6, 0, 186, 384, 106), (34.3, 39.6, 14, 66, 272, 100)]
FIN = A["app"] + .3
def lee(vf):
    p = subprocess.Popen(["ffmpeg","-v","error","-i",sys.argv[1],"-vf",vf,"-f","rawvideo","-pix_fmt","rgb24","-"], stdout=subprocess.PIPE)
    k = 0
    while len(b := p.stdout.read(W*H*3)) == W*H*3: yield k, np.frombuffer(b, np.uint8).reshape(H, W, 3); k += 1
def src(i, t): return round((P[i][1] + min(max(t - P[i][0], 0), P[i][2])) * FPS)
plan = []
for n in range(int(FIN * FPS)):
    t = n / FPS; i = max(k for k, p in enumerate(P) if p[0] <= t + 1e-6); d = P[i][3]; a = min(1, (t - P[i][0]) / d) if d else 1
    plan.append((src(i, t), src(i-1, P[i][0]) if a < 1 else None, a))
usa = {x for p in plan for x in p[:2] if x is not None}
G = {k: f.copy() for k, f in lee(f"fps={FPS}") if k in usa}
for k, f in lee(f"fps={FPS},gblur=sigma=18:steps=3"):
    if k in usa:
        for a, b, x, y, an, al in TAPA:
            if a <= k / FPS <= b: G[k][y:y+al, x:x+an] = f[y:y+al, x:x+an]
for f in G.values(): f[13:43, 118:140] = 0        # punto rojo de "grabando"
o = subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r",str(FPS),"-i","-","-vf","scale=960:2120:flags=lanczos,unsharp=7:7:0.7","-c:v","libx264","-crf","21","-g","15","-pix_fmt","yuv420p","-movflags","+faststart",str(D/"pantalla.mp4")], stdin=subprocess.PIPE)
for a, b, k in plan: o.stdin.write((G[a] if b is None else (G[a]*k + G[b]*(1-k)).astype(np.uint8)).tobytes())
o.stdin.close(); o.wait(); print("pantalla", round(len(plan)/FPS, 1), "s")
