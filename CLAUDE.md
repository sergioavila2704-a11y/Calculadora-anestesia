# AnestesiApp

App de calculadoras de anestesia (React + Vite). Instagram: @anestesiapp.

## Cómo hablar con el dueño del proyecto
- En español, corto y sencillo, sin tecnicismos. Suele escribir desde el celular.

## Videos para redes: preferencias permanentes
- Estilo: el de `videos/volumen-tidal` (vertical 1080x1920, unos 30 s, dibujos animados, voz,
  subtítulos con la palabra activa resaltada, efectos de sonido, cierre con "Link en mi perfil" y "Seguir").
- **Voz: ElevenLabs, Will (`bIHbv24MWmeRgasZH58o`)**. Alternativa aprobada: Liam (`TX3LPaxmHKxFdv7VOQHJ`).
  Modelo `eleven_multilingual_v2`; los ajustes están en `videos/volumen-tidal/voz.py`.
- No usar voces gratuitas locales (Kokoro, Piper, Supertonic): las rechazó por sonar mal.
- Para la voz, "AnestesiApp" se escribe "Anestesi App" y los números van en letras.
- Verificar cada dato clínico contra la app antes de publicar y conservar el aviso
  "Apoyo educativo. No sustituye el criterio clínico."
- Para un video nuevo: copiar esa carpeta, cambiar el guion y los dibujos, y seguir su `LEEME.md`.
- La clave de ElevenLabs nunca se guarda en el repositorio. Va en Network secrets del entorno
  "Calculadora-anestesia" (host `api.elevenlabs.io`, header `xi-api-key`, sin prefijo).
