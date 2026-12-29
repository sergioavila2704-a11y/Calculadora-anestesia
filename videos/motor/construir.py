#!/usr/bin/env python3
"""Arma un video: python3 motor/construir.py tubo  ->  _salida/tubo/index.html
Lee <video>/guion.txt, palabras.json, voz.mp3 y escena.html (dibujos y animacion)."""
import array, json, math, pathlib, re, shutil, subprocess, sys
M = pathlib.Path(__file__).parent; R = M.parent
sys.path.insert(0, str(M)); from guion import leer
V = sys.argv[1]; D = R / V; O = R / "_salida" / V
F, P = leer(D / "guion.txt"), json.load(open(D / "palabras.json"))
# --- quiz: abre una pausa en la voz para que la gente piense ---
# <quiz en="etiqueta" antes="palabras antes" p="linea 1|linea 2" o="A|B|C"></quiz>
EH = (D / "escena.html").read_text(); PAL = [w for f in F for b in f["bloques"] for w in b]; T = P["t"]; ET = {w["et"]: i for i, w in enumerate(PAL) if w["et"]}
QZ, PAUSA = [dict(re.findall(r'(\w+)="([^"]*)"', q)) for q in re.findall(r"<quiz (.*?)></quiz>", EH)], 3.9
if QZ:
    pcm = array.array("h", subprocess.run(["ffmpeg","-v","error","-i",str(D/"voz.mp3"),"-f","s16le","-ac","1","-ar","8000","-"], stdout=subprocess.PIPE, check=True).stdout)
    for q in QZ:                                      # corta en el punto mas callado antes de la palabra
        i = ET[q["en"]] - int(q.get("antes", 0)); t = T[i]
        c = [(sum(map(abs, pcm[int((u-.03)*8000):int((u+.03)*8000)])), u) for u in [t - .36 + k * .02 for k in range(19)]]
        m = min(c)[0]; z = [u for e, u in c if e <= m * 1.6 + 200]; q["i"], q["t"] = i, float(q.get("corte", round(z[len(z)//2], 3)))   # corte="12.7" lo fija a mano
    QZ.sort(key=lambda q: q["t"]); cor = [q["t"] for q in QZ]
    T = [round(t + PAUSA * sum(i >= q["i"] for q in QZ), 3) for i, t in enumerate(T)]
    for k, q in enumerate(QZ): q["ini"] = round(q["t"] + k * PAUSA, 3)
FIN = round(P["fin"] + PAUSA * len(QZ) + 1.7, 1)
A, cap, js, B, n = {"FIN": FIN}, [], [], [], 0
for f in F:
    for b in f["bloques"]:
        x = []
        for w in b:
            if w["et"]: A[w["et"]] = T[n]
            x.append((w, T[n])); n += 1
        B.append(x)
A.update(P.get("et", {}))                            # tiempos sin voz puestos a mano en palabras.json; "capfin" quita el ultimo subtitulo
def seg(e):                                           # "edad+.2" -> segundos
    m = re.match(r"^([a-zA-Z]\w*)?\s*([+-]?[\d.]+)?$", e.strip()); return round((A[m[1]] if m[1] else 0) + float(m[2] or 0), 3)
for i, b in enumerate(B):
    s = 0 if i == 0 else round(b[0][1] - .04, 3); e = round(B[i+1][0][1] - .04, 3) if i + 1 < len(B) else P.get("capfin", FIN); h = []
    for j, (w, t) in enumerate(b):
        id = f"c{i}w{j}"
        h.append(f'<span class="w" id="{id}"><b>{w["ver"]}</b><i data-layout-ignore>{w["ver"]}</i>' + ("<u></u>" if w["k"] else "") + "</span>")
        js.append([id, 0 if n and i == j == 0 else t, b[j+1][1] if j + 1 < len(b) else None, int(w["k"])])
    cap.append(f'<div class="clip cap" id="cap{i}" data-start="{s}" data-duration="{round(e-s,3)}" data-track-index="5"><div class="lin">{" ".join(h)}</div></div>')
C = dict(verde="#34d399", amarillo="#fde047", rojo="#ff6a5e", azul="#7dd3fc", blanco="#ffffff")
def g(id, x, y, s, k=1): return f'<g transform="translate({x} {y}) scale({k})"><g id="{id}">{s}</g></g>'
def t(x, y, s, fs, c="#fff", w=800, a="middle"): return f'<text x="{x}" y="{y}" text-anchor="{a}" font-size="{fs}" font-weight="{w}" fill="{c}">{s}</text>'
def chip(id, x, y, an, s, c="amarillo", fs=58):
    an = float(an); return g(id, x, y, f'<rect x="{-an/2}" y="-54" width="{an}" height="108" rx="28" fill="#0b1211" stroke="{C[c]}" stroke-width="5"/>' + t(0, float(fs)*.35, s, fs, C[c]))
def solido(id, x, y, an, s, c="verde", fs=72):
    an = float(an); return g(id, x, y, f'<rect x="{-an/2}" y="-62" width="{an}" height="124" rx="32" fill="{C[c or "verde"]}"/>' + t(0, float(fs)*.35, s, fs, "#06251a"))
def tarjeta(id, x, y, tit, num, uni, pie=""):
    a = 46 * len(num) + 0
    return g(id, x, y, f'<rect x="-310" y="-160" width="620" height="340" rx="44" fill="#000" opacity=".4"/><rect x="-310" y="-172" width="620" height="340" rx="44" fill="#0b1211" stroke="#34d399" stroke-width="6"/>' + t(0, -106, tit, 40, w=700)
      + f'<text y="52" text-anchor="middle" font-weight="800" fill="#34d399"><tspan font-size="{150 if len(num)<5 else 124}">{num}</tspan><tspan font-size="60" dx="18">{uni}</tspan></text>' + t(0, 130, pie, 34, "#cbd5d1", 600))
def cabeza(id, x, y, k, tipo="cabeza"):
    ojos = '<circle cx="-42" cy="30" r="13" fill="#2b1a10"/><circle cx="42" cy="30" r="13" fill="#2b1a10"/><circle cx="-38" cy="25" r="4.5" fill="#fff"/><circle cx="46" cy="25" r="4.5" fill="#fff"/>'
    ceja = '<path d="M-60 2C-50 -8 -34 -8 -26 0M26 0C34 -8 50 -8 60 2" stroke="#6b3f22" stroke-width="7" fill="none" stroke-linecap="round"/>'
    return g(id, x, y, f'<use href="#{tipo}"/><g id="{id}_verde" opacity="0"><path d="M-108 0C-112 84 -60 142 0 142C60 142 112 84 108 0C62 -22 -62 -22 -104 0Z" fill="#7fbf5a" opacity=".62"/></g><g id="{id}_ojos">{ojos}</g>{ceja}<g id="{id}_feliz"><path d="M-30 94C-16 114 16 114 30 94" stroke="#a63f35" stroke-width="8" fill="none" stroke-linecap="round"/></g>'
      f'<g id="{id}_mal" opacity="0"><path d="M-34 104C-22 90 -12 114 0 102C12 90 22 114 34 100" stroke="#7a2a24" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M92 -20C104 0 104 14 92 14C80 14 80 0 92 -20Z" fill="#8fe3ff"/></g>', k)
def frasco(id, x, y, k, l1, l2, c="#5aaee6"):
    return g(id, x, y, f'<ellipse cx="0" cy="168" rx="104" ry="18" fill="#000" opacity=".3"/><path d="M-60 -92H60L88 -50V140Q88 164 64 164H-64Q-88 164 -88 140V-50Z" fill="#dff3fb" opacity=".94"/><path d="M-88 10H88V140Q88 164 64 164H-64Q-88 164 -88 140Z" fill="#bfe6f7"/><rect x="-88" y="-20" width="176" height="130" fill="#fff"/><rect x="-88" y="-20" width="176" height="28" fill="{c}"/>'
      + t(0, 50, l1, 30, "#0b1211") + t(0, 90, l2, 32, "#0b1211") + f'<rect x="-66" y="-150" width="132" height="64" rx="10" fill="url(#metal)"/><rect x="-44" y="-172" width="88" height="30" rx="8" fill="{c}"/><path d="M-66 -44V-30" stroke="#fff" stroke-width="9" opacity=".7" stroke-linecap="round"/>', k)
def tubito(id, x, y, k, l1, c, tapa):
    return g(id, x, y, f'<rect x="-52" y="-176" width="118" height="400" rx="54" fill="#000" opacity=".28"/><path d="M-58 -180H58V160A58 58 0 0 1 -58 160Z" fill="#e8f4f8" opacity=".95"/><path d="M-46 -60H46V158A46 46 0 0 1 -46 158Z" fill="{c}"/><rect x="-58" y="-20" width="116" height="120" fill="#fff"/>' + t(0, 52, l1, 40 if len(l1) < 6 else 24, "#0b1211")
      + f'<rect x="-70" y="-226" width="140" height="74" rx="16" fill="{tapa}"/><path d="M-50 -210V-168M-20 -210V-168M20 -210V-168M50 -210V-168" stroke="#fff" stroke-width="6" opacity=".35"/><path d="M-40 -130V-40" stroke="#fff" stroke-width="9" opacity=".6" stroke-linecap="round"/>', k)
def bolsa(id, x, y, k, l1, l2, c="#cfeefb"):
    return g(id, x, y, f'<rect x="-140" y="-200" width="300" height="420" rx="46" fill="#000" opacity=".28"/><rect x="-26" y="-250" width="52" height="50" rx="12" fill="none" stroke="#dfe9ee" stroke-width="12"/><rect x="-150" y="-212" width="300" height="420" rx="46" fill="#f2f9fc" opacity=".96"/><clipPath id="{id}_c"><rect x="-136" y="-198" width="272" height="392" rx="36"/></clipPath><g clip-path="url(#{id}_c)"><rect id="{id}_nivel" x="-136" y="-130" width="272" height="330" fill="{c}"/></g><rect x="-104" y="-84" width="208" height="150" rx="14" fill="#fff"/>'
      + t(0, -18, l1, 38 if len(l1) < 9 else 29, "#0b1211") + t(0, 38, l2, 40, "#0b1211") + '<path d="M-114 -160V150" stroke="#fff" stroke-width="12" opacity=".8" stroke-linecap="round"/><rect x="-16" y="206" width="32" height="46" rx="8" fill="#9fb4bf"/>', k)
def bomba(id, x, y, k):
    return g(id, x, y, '<rect x="-300" y="-170" width="600" height="390" rx="50" fill="#000" opacity=".4"/><rect x="-300" y="-190" width="600" height="390" rx="50" fill="url(#metal)"/><rect x="-268" y="-158" width="536" height="220" rx="26" fill="#07110e" stroke="#66727a" stroke-width="6"/>'
      + "".join(f'<circle cx="{c}" cy="130" r="36" fill="#26323a"/><path d="{p}" fill="{f}"/>' for c, p, f in ((-190, "M-206 138L-190 114L-174 138Z", "#fff"), (-90, "M-106 122L-90 146L-74 122Z", "#fff"), (200, "M186 110L222 130L186 150Z", "#34d399")))
      + f'<circle id="{id}_luz" cx="60" cy="130" r="17" fill="#34d399"/>', k)
def medidor(id, x, y, uni):
    return g(id, x, y, f'<circle id="{id}_hv" r="470" fill="url(#haloV)" opacity=".4"/><circle id="{id}_hr" r="490" fill="url(#haloR)" opacity="0"/><circle r="350" cy="16" fill="#000" opacity=".5"/><circle r="350" fill="url(#metal)"/><circle r="316" fill="url(#cara)" stroke="#66727a" stroke-width="4"/><path id="{id}_base" fill="none" stroke="#33413f" stroke-width="26"/><path id="{id}_av" fill="none" stroke="#34d399" stroke-width="30" pathLength="100" opacity="0"/><path id="{id}_ar" fill="none" stroke="#ff4b3e" stroke-width="30" pathLength="100" opacity="0"/><g id="{id}_tk" stroke="#dfe7e4" stroke-width="5" stroke-linecap="round"></g><g id="{id}_tn" font-size="34" font-weight="700" fill="#dfe7e4" text-anchor="middle"></g><g id="{id}_dentro"></g><g id="{id}_ag"><path d="M-17 -240L0 -294L17 -240Z" fill="#fde047" stroke="#0a1110" stroke-width="5" stroke-linejoin="round"/></g><text id="{id}_lec" y="232" text-anchor="middle" font-size="96" font-weight="800" fill="#fff">0</text>' + t(0, 280, uni, 38, w=700))
def jeringa(id, x, y, k, c="#bfe6f7"):
    return g(id, x, y, f'<rect x="-62" y="-168" width="136" height="350" rx="20" fill="#000" opacity=".25"/><path d="M0 -290V-190" stroke="#c3ced6" stroke-width="7"/><path d="M-20 -200H20L30 -168H-30Z" fill="#7dbb8f"/><rect x="-64" y="-170" width="128" height="350" rx="18" fill="#f3fafd" opacity=".95" stroke="#9fb4bf" stroke-width="5"/><rect id="{id}_liq" x="-54" y="-160" width="108" height="200" fill="{c}"/><g id="{id}_emb"><rect x="-54" y="40" width="108" height="30" rx="6" fill="#26323a"/><rect x="-12" y="70" width="24" height="200" fill="#dfe5e9"/><rect x="-60" y="262" width="120" height="26" rx="10" fill="#c3ced6"/></g><path d="M20 -120H54M34 -80H54M20 -40H54M34 0H54M20 40H54M34 80H54M20 120H54" stroke="#26323a" stroke-width="5"/><rect x="-92" y="172" width="184" height="24" rx="10" fill="#dfe5e9"/>', k)
def no(id, x, y, k=1): return g(id, x, y, '<use href="#no"/>', k)
MAC = {f.__name__: f for f in (chip, solido, tarjeta, cabeza, frasco, tubito, bolsa, bomba, medidor, no, jeringa)}
def macros(s): return re.sub(r"\{\{(\w+)\|(.+?)\}\}", lambda m: MAC[m[1]](*[a.strip() for a in m[2].split("|")]), s)
esc = (D / "escena.html").read_text(); num = [0]
m = re.search(r"<estilo>(\w+)</estilo>", esc); E = m[1] if m else None
def escena(m):
    a = dict(re.findall(r'(\w+)="([^"]*)"', m[1])); num[0] += 1; s, e = seg(a["de"]), seg(a["a"]); i = num[0]
    return f'<div class="clip esc" id="e{i}" data-start="{s}" data-duration="{round(e-s,3)}" data-track-index="1">{'' if E else f'<img class="fondo" src="assets/fondo-{a["fondo"]}.jpg" alt="">'}<svg viewBox="0 0 1080 1920"><g id="cam{i if not E else 'E'+str(i)}">{m[2]}</g></svg></div>'
sc = re.search(r"<script>(.*?)</script>", esc, re.S)[1]; fx = re.search(r"<sfx>(.*?)</sfx>", esc, re.S)[1]
cuerpo = macros("\n".join(escena(m) for m in re.finditer(r"<escena (.*?)>(.*?)</escena>", esc, re.S)))
MOD = [("kg","#34d399"),("ETT","#60a5fa"),("Vt","#22d3ee"),("NE","#f87171"),("mg/kg","#fbbf24"),("AL","#a78bfa"),("I / O","#60a5fa"),("pH","#f472b6"),("HCO₃","#34d399"),("Ca²⁺","#fbbf24"),("Apfel","#fb923c"),("Hto","#f87171"),("VAD","#22d3ee"),("ASA","#a78bfa"),("PAM","#f472b6"),("K⁺","#34d399")]
tap = ""
for i, (s, c) in enumerate(MOD):
    a = -math.pi/2 + i * math.pi / 8; fs = 34 if len(s) < 4 else 27
    tap += f'<g transform="translate({504+326*math.cos(a):.1f} {806+326*math.sin(a):.1f})"><g class="tapa"><g class="gira"><circle r="58" cy="7" fill="#000" opacity=".35"/><circle r="56" fill="url(#metal)"/><circle r="45" fill="#0b1211"/><circle r="45" fill="{c}" opacity=".24"/><circle r="41" fill="none" stroke="{c}" stroke-width="3"/><text data-layout-allow-overlap data-layout-ignore y="{fs*.35:.0f}" text-anchor="middle" font-size="{fs}" font-weight="800" fill="#fff">{s}</text></g></g></g>'
ini = seg("app-.25")
cierre = f'<div class="clip esc" id="cierre" data-start="{ini}" data-duration="{round(FIN-ini,3)}" data-track-index="1"><img class="fondo" src="assets/fondo-tela.jpg" alt=""><svg viewBox="0 0 1080 1920">' + (M/"cierre.svg").read_text().replace("<!--TAPAS-->", tap) + "</svg></div>"
FX2 = dict(pizarra="plumon app-.2 .3\nplumon link-.05 .3", comic="impact-bass-1 app-.2 .3", neon="neon app-.2 .3", pixel="poder app-.2 .16\nmoneda n16+.2 .14\nmoneda sig+.4 .12")
if E:
    X = M / "estilos"; cierre = ""; ini = FIN
    fx += "\n" + FX2[E] + "\nclick-soft fin+.1 .8"
else: fx += "\nwhoosh-short app-.3 .25\nsparkle n16+.2 .14\npop link-.05 .3\npop sig-.05 .25\nclick-soft fin+.1 .8"
for q in QZ: fx += "".join(f"\ntic {q['ini'] + .75 + k} .3" for k in range(3)) + f"\npop {q['ini'] + .02} .25\nding {q['ini'] + PAUSA - .15} .16"
QH = "".join(f'<div class="clip qz" id="qz{k}" data-start="{q["ini"]}" data-duration="{PAUSA}" data-track-index="7" style="position:absolute;inset:0;z-index:25"><svg viewBox="0 0 1080 1920" style="position:absolute;inset:0;width:1080px;height:1920px;font-family:E"><g id="qg{k}"></g></svg></div>' for k, q in enumerate(QZ))
fin, aud = {}, ""
for i, l in enumerate(sorted((x.split() for x in fx.strip().splitlines() if x.strip()), key=lambda l: seg(l[1]))):
    s = max(0, seg(l[1])); d = min({"pop":.7,"whoosh-short":.56,"impact-bass-1":1.6,"moneda":.6,"salto":.25,"poder":.8,"golpe8":.4,"plumon":.6,"neon":.5,"tic":.16,"ding":.7,"click-soft":.35,"sparkle":1.7}[l[0]], FIN - s); p = next(p for p in range(11, 30) if fin.get(p, 0) <= s); fin[p] = s + d
    aud += f'<audio id="sfx{i}" src="assets/sfx/{l[0]}.mp3" data-start="{s}" data-duration="{round(d,3)}" data-volume="{l[2]}" data-track-index="{p}"></audio>\n'
# <extra>: html directo (p. ej. una grabacion de pantalla). Los .mp4 de la carpeta del video se copian a assets
m = re.search(r"<extra>(.*?)</extra>", EH, re.S); EXTRA = re.sub(r"\[\[(.+?)\]\]", lambda m: str(seg(m[1])), m[1]) if m else ""
SOB = f'<div class="clip sobre" id="sobre" data-start="0" data-duration="{FIN}" data-track-index="6" style="position:absolute;inset:0;z-index:15"><svg viewBox="0 0 1080 1920" style="position:absolute;top:36px;width:1080px;height:1920px;overflow:visible" data-layout-ignore></svg></div>'
h = f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><title>AnestesiApp - {V}</title><script src="assets/gsap.min.js"></script>{(M/"base.css.html").read_text()}{"<style>"+(M/"estilos"/(E+".css")).read_text()+"</style>" if E else ""}</head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{FIN}" data-width="1080" data-height="1920" data-fps="30">
<svg width="0" height="0" style="position:absolute" data-layout-ignore>{(M/"defs.svg").read_text()}</svg>
{f'<div class="clip" id="fondoE" data-start="0" data-duration="{FIN}" data-track-index="0" style="position:absolute;inset:0"><svg id="fsvg" width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0"></svg></div>' if E else ""}
{cuerpo}
{EXTRA}
{cierre}
{SOB if E=="pizarra" else ""}
{QH}
{chr(10).join(cap)}
<audio id="voz" src="assets/voz.mp3" data-start="0" data-duration="{FIN}" data-volume="1" data-track-index="10"></audio>
{aud}</div>
<script>
const A={json.dumps(A)},PAL={json.dumps(js)};
{(M/"motor.js").read_text()}
{(M/"estilos/comun.js").read_text()+(M/"estilos"/(E+".js")).read_text() if E else ""}
const QZ={json.dumps([dict(t=q["ini"],p=q["p"].split("|"),o=q["o"].split("|")) for q in QZ])},PAUSA={PAUSA};
{"QZ.forEach(quizE);" if E else ""}
{sc}
{"cierreE();" if E else "cierre();"}
tl.set({{}},{{}},A.FIN);window.__timelines=window.__timelines||{{}};window.__timelines["main"]=tl;
</script></body></html>'''
O.mkdir(parents=True, exist_ok=True); shutil.copytree(M / "assets", O / "assets", dirs_exist_ok=True)
for v in D.glob("*.mp4"): shutil.copy(v, O / "assets" / v.name)
if QZ:
    b = [0] + cor + [None]; n = len(b) - 1
    fc = ";".join(f"[0:a]atrim={b[k]}" + (f":{b[k+1]}" if b[k+1] else "") + f",asetpts=N/SR/TB,afade=t=in:d=0.01" + (f",apad=pad_dur={PAUSA}" if k < n - 1 else "") + f"[s{k}]" for k in range(n)) + ";" + "".join(f"[s{k}]" for k in range(n)) + f"concat=n={n}:v=0:a=1"
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(D/"voz.mp3"),"-filter_complex",fc,"-b:a","192k",str(O/"assets/voz.mp3")], check=True)
else: shutil.copy(D / "voz.mp3", O / "assets/voz.mp3")
(O / "index.html").write_text(h); print(V, FIN, "s", {k: v for k, v in A.items()} if "-v" in sys.argv else "")
