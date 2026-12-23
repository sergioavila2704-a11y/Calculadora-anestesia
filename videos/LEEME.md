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

## Estilos

En `escena.html`, la primera línea elige el estilo: `<estilo>pizarra</estilo>` (o `comic`, `neon`, `pixel`). Sin esa línea sale el estilo original.
Cada estilo vive en `motor/estilos/` con su letra, fondo, dibujos y cierre.
Ojo con la letra: los números deben leerse sin duda (se descartaron Orbitron y Pixelify Sans porque confundían 7/1 y 2/8).

## Quiz

`<quiz en="etiqueta" antes="1" p="línea 1|línea 2" o="A|B|C"></quiz>` abre una pausa de 3.9 s en la voz,
antes de la palabra con esa etiqueta (`antes` retrocede palabras), con opciones y cuenta regresiva. No gasta voz. Puede haber varios.
Variar cuál letra es la correcta.

## Grabaciones de pantalla

`<extra>...</extra>` en `escena.html` mete HTML directo (por ejemplo una grabación); `[[etiqueta+.2]]` se cambia por segundos.
Ejemplo: `iphone/` (instalar en iPhone). `iphone/pantalla.py grabacion.mp4` ajusta la grabación a la voz y tapa contactos, perfiles y otras apps.
La grabación original no se guarda en el repositorio porque muestra datos de otras personas.
