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

## Recuperación del 2026-12-17
- El código se había perdido y se reconstruyó desde esta ficha. Muestra sintética `2026-12-17-prueba-zenzsual` v2 (sin videos del creador; sin cara, así que R1 no se probó).
- **Silenciar:** `herramientas/lib/silenciar.ts`. Con bordes corridos: `"silenciar": [{"texto": "vibración", "antes_s": 0.18, "despues_s": -0.11}]`. En la muestra Whisper turbo puso la palabra 0.12–0.16 s tarde (n = 1) y con el aire normal se oía "vi": mirar el espectrograma antes y volver a transcribir el final siempre.
- **Desenfocar:** `herramientas/py/desenfocar.py` sigue el objeto y escribe las claves; en las notas, `"desenfocar": [{"archivo": "desenfoque-1.json"}]` o `claves` a mano. Lo dibuja `src/reel/DesenfoqueZonas.tsx`. Cubrió 305 de 305 cuadros en la muestra; si dice "tramos dudosos", revisarlos cuadro por cuadro.
- **SUPUESTOS del titular** (no quedaron medidos): separación 18 px, relleno a los lados 30 px, esquinas 12 px y forma de la sombra. Se cambian en `perfil.json` → `motor.titular.dos_letras`.
- **Windows:** `render.ts` usa junctions y `editar.ts` ya no llama a `npx` (antes salían con EPERM y con código null).

- 2026-12-18 · Borrar subtítulos quemados (blanco con borde rosa): detectar el borde rosa (H 155–3, S≥110, V≥150), quitar antes las manchas rosas llenas (decoración, etiquetas) o se pegan a la frase, rellenar huecos y aceptar grupos de 25–190 px de alto. El inpaint deja la zona algo lisa sobre los frascos; sobre la blusa no se nota.
- 2026-12-18 · Un recuadro grande (gancho blanco) no se rellena bien con inpaint; con la mediana de 2 s de cuadros limpios queda mejor, pero si pasa una mano por ahí se ve cortada.

- 2026-12-18 · Antes de entrar a una toma con voz nueva, cortar el original midiendo el volumen cada 30 ms y transcribir el tramo cortado: el corte en 12.5 s dejó entrar el inicio de "tenemos" (se cortó en 12.27 s). Transcribir siempre el final completo y escuchar cada unión.
- 2026-12-18 · VoxCPM2: sin transcripción de la muestra no se come las primeras palabras ("que", "tenemos que"). El servidor de VoiceStudio en modo dev (`dev-backend.mjs`) se reinicia solo y corta generaciones; arrancarlo directo: `uv run --no-sync uvicorn main:app --app-dir backend --host 127.0.0.1 --port 3900` con OMNIVOICE_DATA_DIR, OMNIVOICE_ENGINES_DIR y HF_HOME en `vendor/voicestudio-datos`.
