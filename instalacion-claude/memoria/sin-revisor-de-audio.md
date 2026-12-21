---
name: sin-revisor-de-audio
description: No lanzar el subagente revisor-de-audio al terminar un video; se entrega directo tras uniones.py
metadata:
  type: feedback
---

Cuando el editor termina, el video se entrega. No se lanza `revisor-de-audio` ni su ronda de correcciones.

**Why:** tardaba demasiado (la usuaria, 2026-12-18). El subagente no se borró, por si lo pide de vuelta.

**How to apply:** el editor lee una vez el texto antes de armar (frases cerradas, advertencias, número de productos) y `uniones.py` debe decir TODO LIMPIO. Relacionado: [[uniones-de-voz-limpias]].
