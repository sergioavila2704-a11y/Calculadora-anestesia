#!/usr/bin/env python3
"""Genera index.html a partir de plantilla.tpl: inserta subtitulos, sonidos y tapas de modulos.
Uso: python3 construir.py"""
import json, math, pathlib
D = pathlib.Path(__file__).parent
T = [.15, 3.6, 7.2, 12.85, 15.75, 20.2, 24.6, 28.2]   # inicio de cada frase de voz
# Los dibujos se animaron con una voz base; la voz nueva marca el ritmo y "u" pasa de un tiempo al otro.
V0 = json.load(open(D / "palabras-base.json")); V0[6][-2:] = [["AnestesiApp.", V0[6][-2][1]]]
N = json.load(open(D / "palabras.json"))               # tiempos reales de la voz (voz.py)
W = N["frases"]
assert [len(f) for f in V0] == [len(f) for f in W], "cada frase debe tener las mismas palabras"
FIN = round(N["fin_voz"] + 1.6, 1)
MAPA = [(0, 0)]
for l, f in enumerate(V0):
    for a, b in zip(f, W[l]):
        x, y = round(T[l] + a[1], 3), b[1]
        if x > MAPA[-1][0] + .12 and y > MAPA[-1][1] + .08: MAPA.append((x, y))
MAPA.append((32, FIN))
def u(x):
    for (a, b), (c, d) in zip(MAPA, MAPA[1:]):
        if x <= c: return round(b + (x - a) * (d - b) / (c - a), 3)
    return FIN
# cada bloque: (frase, primera palabra, textos). *texto* = palabra con recuadro
B = [
 (0, 0, ["¿Sabías","que","el","volumen","*tidal*"]), (0, 5, ["no","se","calcula","con","el","peso","*real?*"]),
 (1, 0, ["Los","pulmones","no","crecen","con","los","*kilos:*"]), (1, 7, ["dependen","de","la","*estatura.*"]),
 (2, 0, ["Una","mujer","de","*165*","centímetros"]), (2, 5, ["tiene","un","peso","predicho","de","*57*","kilos."]),
 (3, 0, ["Multiplícalo","por","*6*","a","*8*","mililitros","por","kilo:"]),
 (4, 0, ["de","*342*","a","*456*","mililitros."]),
 (5, 0, ["Con","sus","*95*","kilos","reales,"]), (5, 5, ["le","darías","hasta","*760.*"]),
 (6, 0, ["Y","esta","es","solo","una"]), (6, 5, ["de","las","*16*","herramientas","de","AnestesiApp."]),
 (7, 0, ["El","*link*","está","en","mi","perfil,"]), (7, 6, ["y","sígueme","para","más","contenido."]),
]
starts = [W[l][a][1] for l, a, _ in B]
cap, js = [], []
for i, (l, a, ws) in enumerate(B):
    s = 0 if i == 0 else round(starts[i] - .04, 3)
    e = round(starts[i + 1] - .04, 3) if i + 1 < len(B) else FIN
    h = []
    for j, w in enumerate(ws):
        k = w.startswith("*"); w = w.strip("*"); t = W[l][a + j][1]
        if i == 0 and j == 0: t = 0.0
        n = W[l][a + j + 1][1] if j + 1 < len(ws) else None
        id = f"c{i}w{j}"
        h.append(f'<span class="w{" k" if k else ""}" id="{id}"><b>{w}</b><i>{w}</i>' + ('<u></u>' if k else '') + '</span>')
        js.append([id, t, n, int(k)])
    cap.append(f'<div class="clip cap" id="cap{i}" data-start="{s}" data-duration="{round(e-s,3)}" data-track-index="5"><div class="lin">{" ".join(h)}</div></div>')
MOD = [("kg","#34d399"),("ETT","#60a5fa"),("Vt","#22d3ee"),("NE","#f87171"),("mg/kg","#fbbf24"),("AL","#a78bfa"),("I / O","#60a5fa"),("pH","#f472b6"),
       ("HCO₃","#34d399"),("Ca²⁺","#fbbf24"),("Apfel","#fb923c"),("Hto","#f87171"),("VAD","#22d3ee"),("ASA","#a78bfa"),("PAM","#f472b6"),("K⁺","#34d399")]
tap = []
for i, (t, c) in enumerate(MOD):
    a = -math.pi/2 + i * 2 * math.pi / 16
    x, y = 504 + 326 * math.cos(a), 806 + 326 * math.sin(a)
    fs = 34 if len(t) < 4 else 27
    tap.append(f'<g transform="translate({x:.1f} {y:.1f})"><g class="tapa"><g class="gira"><circle r="58" cy="7" fill="#000" opacity=".35"/><circle r="56" fill="url(#metal)"/><circle r="45" fill="#0b1211"/><circle r="45" fill="{c}" opacity=".24"/><circle r="41" fill="none" stroke="{c}" stroke-width="3"/><text data-layout-allow-overlap data-layout-ignore y="{fs*.35:.0f}" text-anchor="middle" font-size="{fs}" font-weight="800" fill="#fff">{t}</text></g></g></g>')
SFX = [("pop",1.19,.35),("whoosh-short",2.1,.3),("impact-bass-1",3.03,.5),("click-soft",4.9,.5),("click-soft",5.05,.5),("pop",5.2,.4),("whoosh-short",5.75,.3),
       ("whoosh-short",7.1,.2),("pop",11.36,.45),("whoosh-short",12.72,.3),("pop",13.73,.4),("click-soft",15.99,.7),("sparkle",17.67,.22),
       ("whoosh-short",20.1,.3),("pop",20.6,.35),("impact-bass-1",23.24,.55),("whoosh-short",24.5,.3),("sparkle",26.36,.2),("pop",28.36,.45),("pop",29.64,.4),("click-soft",30.44,.9)]
fin, aud = {}, []
for i, (n, t, v) in enumerate(SFX):
    t = u(t)
    d = min(FIN - t, {"pop":.7,"whoosh-short":.56,"impact-bass-1":1.6,"click-soft":.35,"sparkle":1.7}[n])
    p = next((p for p in range(11, 20) if fin.get(p, 0) <= t)); fin[p] = t + d
    aud.append(f'<audio id="sfx{i}" src="assets/sfx/{n}.mp3" data-start="{t}" data-duration="{d}" data-volume="{v}" data-track-index="{p}"></audio>')
h = open(D / "plantilla.tpl").read()
for k, v in {"<!--CAPS-->": "\n".join(cap), "<!--TAPAS-->": "\n".join(tap), "<!--SFX-->": "\n".join(aud), "/*PALABRAS*/": json.dumps(js), "/*MAPA*/": json.dumps(MAPA), "@FIN@": str(FIN)}.items():
    h = h.replace(k, v)
import re
h = re.sub(r"@([\d.]+)-([\d.]+)@", lambda m: f'data-start="{u(float(m[1]))}" data-duration="{round(u(float(m[2])) - u(float(m[1])), 3)}"', h)
open(D / "index.html", "w").write(h)
