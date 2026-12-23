"""Lee guion.txt. Una frase por linea. Formato de palabra: *mostrar@etiqueta=como_se_dice
* = recuadro; @ = etiqueta para animar; = pronunciacion; _ une palabras; / corta el subtitulo; [tono] no se muestra."""
import re
def leer(p):
    frases = []
    for l in open(p, encoding="utf-8"):
        l = l.strip()
        if not l or l.startswith("#"): continue
        m = re.match(r"\[(.+?)\]\s*", l); tono = m[0].strip() if m else ""; l = l[m.end():] if m else l
        bloques = [[]]
        for t in l.split():
            if t == "/": bloques.append([]); continue
            pre = ""
            if t[0] in "¿¡" and t[1] == "*": pre, t = t[0], t[1:]
            k = t.startswith("*"); t = t.lstrip("*"); m = re.match(r"([^@=]+)(?:@(\w+)([^=\w]*))?(?:=(.+))?$", t)
            ver, et, cola, dic = m[1], m[2], m[3] or "", m[4]
            ver = pre + (ver + cola).replace("_", " ")
            dic = (pre + dic.replace("_", " ")) if dic else ver
            bloques[-1].append(dict(ver=ver, dic=dic, k=k, et=et))
        frases.append(dict(tono=tono, bloques=[b for b in bloques if b]))
    return frases
