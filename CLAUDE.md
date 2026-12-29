# AnestesiApp

App de calculadoras de anestesia (React + Vite). Instagram: @anestesiapp.

## Cómo hablar con el dueño del proyecto
- En español, corto y sencillo, sin tecnicismos. Suele escribir desde el celular.

## Videos para redes: preferencias permanentes
- Estilo: vertical 1080x1920, unos 30-40 s, dibujos animados, voz, subtítulos con la palabra activa
  resaltada, efectos de sonido, cierre con "Link en mi perfil" y "Seguir".
- **Voz: ElevenLabs, Liam (`TX3LPaxmHKxFdv7VOQHJ`), modelo `eleven_v3`**. Alternativa aprobada:
  Will (`bIHbv24MWmeRgasZH58o`). Los ajustes están en `videos/motor/voz.py`.
- Narración conversacional: empieza con una pregunta, frases cortas, un caso concreto con números y una advertencia.
- Estilos que le gustan: pizarra, cómic, neón y pixel art (además del original). Variar temas y estilos.
- **Interactuar con la audiencia**: quizzes que hagan pensar (pregunta, opciones A/B/C, cuenta regresiva, "Comenta tu respuesta")
  y un gancho para descargar la app al final.
- No usar voces gratuitas locales (Kokoro, Piper, Supertonic): las rechazó por sonar mal.
- Lema: "De un residente para todos" (no "para residentes").
- Para la voz, "AnestesiApp" se escribe "Anestesi App" y los números van en letras.
- Verificar cada dato clínico contra la app antes de publicar y conservar el aviso
  "Apoyo educativo. No sustituye el criterio clínico."
- Para un video nuevo: seguir `videos/LEEME.md` (motor compartido en `videos/motor`).
- La clave de ElevenLabs nunca se guarda en el repositorio. Va en Network secrets del entorno
  "Calculadora-anestesia" (host `api.elevenlabs.io`, header `xi-api-key`, sin prefijo).
