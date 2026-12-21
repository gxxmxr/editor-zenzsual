# Aprendizajes del estilo Zenzsual TikTok

## Recorrido por versiones

| Versión | Qué cambió | Qué dijo el creador |
|---|---|---|
| Muestra v1–v2 (2026-12-16) | Titular y subtítulos sobre fondo neutro | "Sí, los apruebo" (2026-12-16) |

## Cómo se hace cada cosa
- **Titular:** `src/estilo/titular-dos-letras.ts` (valores y curva) y `src/reel/TitularDosLetras.tsx`. Se prende con `motor.titular` de la ficha; el texto va en `notas-director.json` → `titular`, con `\n` entre renglones.
- **Subtítulos:** `motor.subtitulos` pisa lo medido en `estilo/estilo.json`. `armar-edl.ts` quita los que caen mientras está el titular.
- **Fuentes:** Montserrat y Bebas Neue son OFL. Impact es de Microsoft: se copió de este Windows y no se sube ni se comparte.
- **Silenciar:** `notas-director.json` → `"silenciar": ["desvivir"]`; lo aplica `armar-edl.ts` (`herramientas/lib/silenciar.ts`). Calla todas las veces que se dice, con 0.10 s de aire por lado (con 0.06 se asomaba el final de "desvivir"). Si la frase no aparece o está escrita en pantalla, se detiene. No toca el audio de los inserts. Prueba: `pruebas/unit/silenciar.test.ts`.
- Prueba del titular: `npx vitest run pruebas/unit/titular-dos-letras.test.ts`.

## Qué no funcionó
- `render.ts` fallaba en este Windows (EPERM al crear el enlace de `public/`). Ahora usa junctions.
- `medir.ts` tardó 17 min en r1 y leyó la marca de agua, no los subtítulos: no se corrió en r2–r4.
- `medir-capas.ts` no ve este titular: solo busca en el 42 % de arriba.

## Costos
Ninguno hasta hoy.

- 2026-12-17 · Antes de quitar una palabra, comprobar sus bordes en el espectrograma: con Whisper turbo los tiempos salieron corridos hasta ~0.3 s y la palabra se seguía oyendo. Después del render, volver a transcribir el video final.
- 2026-12-17 · Si la cara está más abajo que en las referencias, titular y subtítulos van bajo la barbilla (Klara educativo 2: y 1400 y 1340). Decisión del editor, pendiente de que el creador la confirme.
- 2026-12-17 · `herramientas/py/desenfocar.py` tapa modelos anatómicos; si el objeto sale rápido del cuadro, usar `claves` a mano.
