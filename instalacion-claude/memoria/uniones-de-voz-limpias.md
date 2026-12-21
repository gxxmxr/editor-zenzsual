---
name: uniones-de-voz-limpias
description: Prioridad de la usuaria al editar videos - ningún corte ni entrada a animación puede partir la última palabra
metadata:
  type: feedback
---

Al editar videos, la usuaria exige que la última palabra antes de una animación o voz generada se oiga completa. No quiere tener que corregirlo en cada video.

**Why:** lo corrigió dos veces (2026-12-18). La causa era cortar con los tiempos por palabra normales de Whisper, que se adelantan hasta 0.6 s.

**How to apply:** en `mi-editor`, sacar tiempos con `herramientas/py/palabras.py` (DTW + volumen), armar con `herramientas/py/armar-rapido.py` (revisar → probar → final) y no entregar sin que su comprobación de voz diga TODO LIMPIO. Reglas completas en `proyectos/_cola/GUIA.md`. Relacionado: [[mockups-al-nombrar-productos]].
