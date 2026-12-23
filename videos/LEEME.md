# Videos de AnestesiApp

Cada carpeta es un video. Todos comparten el mismo motor (`motor/`): subtítulos, dibujos, sonidos y cierre.

| Carpeta | Tema |
|---|---|
| `tidal` | Volumen tidal con peso predicho |
| `tubo` | Tubo endotraqueal en niños |
| `apfel` | Riesgo de náusea y vómito (Apfel) |
| `lidocaina` | Dosis máxima de lidocaína |
| `sangrado` | Sangrado permisible |
| `norepinefrina` | Norepinefrina en mL/h |
| `calcio` | Calcio corregido por albúmina |

`volumen-tidal` es la primera versión (voz Will), con su propio motor.

## Hacer un video nuevo

1. Crear `<video>/guion.txt`. Formato en `motor/guion.py`: `mostrar@etiqueta=como_se_dice`,
   `*` resalta, `/` cambia de subtítulo. El cierre usa siempre `app, n16, link, sig, fin`.
2. Voz: `python3 motor/voz.py <video>` (Liam, `eleven_v3`). De uno en uno o de dos en dos:
   el plan gratis no acepta más a la vez. Crea `voz.mp3` y `palabras.json`.
3. Dibujos: `<video>/escena.html`. Los tiempos se escriben con las etiquetas del guion
   (`A.v80`, `de="mujer-.3"`), así la animación cae justo en la palabra.
   Piezas listas (`{{pieza|id|x|y|...}}`): chip, solido, tarjeta, cabeza, frasco, jeringa, tubito, bolsa, bomba, medidor, no.
4. Armar: `python3 motor/construir.py <video>` crea `_salida/<video>/` (no se sube al repositorio).
5. Dentro de esa carpeta, con el CLI de HyperFrames: `check --json` y `render -o video.mp4`.

Antes de publicar: comprobar cada número contra la app y escuchar el video completo.
