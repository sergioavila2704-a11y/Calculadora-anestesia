# Video: volumen tidal

- `voz.py`: guion y voz de ElevenLabs. Genera `assets/voz.mp3` y `palabras.json` (gasta unos 550 créditos).
- `plantilla.tpl`: dibujos y animaciones, en los tiempos de `palabras-base.json`.
- `construir.py`: subtítulos y sonidos. Ajusta los dibujos al ritmo de la voz y genera `index.html`.

Pasos: `python3 voz.py`, `python3 construir.py`, `npx hyperframes check`, `npx hyperframes render`.
Si cambian las palabras del guion, hay que actualizar también los subtítulos de `construir.py` y `palabras-base.json`.

Números verificados con la app: mujer de 165 cm, peso predicho 57 kg, 6-8 mL/kg = 342-456 mL.
