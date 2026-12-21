# Clips de producto desde un live

Entrada: un live de unos 30 min. Salida: varios clips verticales de máximo 45 s, **incluidos los 3.1 s del cierre** (cuerpo de hasta 41.9 s).
Rutas: `ED` = `C:/Users/GIOMAR/Editor/mi-editor`. Modelo de acabado: `ED/proyectos/2026-12-17-nuevo-dos-partes` (parte 1, v9). Reglas del estilo: `ED/estilo/estilos/zenzsual-tiktok/perfil.md` y `aprendizajes.md`, léelos antes de empezar.

## 1. Qué tramos sirven
Transcribe el live completo una sola vez y guarda la transcripción con tiempos. Saca también una hoja de cuadros (uno cada 5 s).
Un tramo es candidato solo si cumple las dos cosas:
- **El producto se ve**: la doctora lo muestra o lo tiene en la mano (compruébalo en cuadros, no solo por el texto).
- **Habla de ese producto**: qué es, cómo se usa o qué beneficio tiene.

Deja fuera lo solo educativo, aunque sea bueno, además de saludos, lectura del chat, sorteos, pausas y problemas técnicos. No generes esos clips. Apunta los tramos educativos con sus tiempos en `apartados.md`.
Si explica el producto y lo muestra unos segundos después, el tramo cuenta; ajusta el inicio.

## 2. Lista de clips
- Un producto y una idea por clip. Puede unir tramos cercanos del mismo producto, sin cambiar el sentido ni el orden.
- Estructura: gancho, producto, cómo se usa o qué apoya, cierre. Si dos tramos dicen lo mismo, queda el mejor.
- Guarda `clips.json`: producto, tramos, duración, gancho, frases a sustituir, qué desenfocar.
- Muestra la lista en una tabla con una sola pregunta para aprobarla. Haz **un clip completo primero**; con su visto bueno sigue con los demás.

## 3. Frases no permitidas
Sigue la sección "Promesas de salud" del perfil y el manual de claims. Por cada frase, en este orden:
1. **Quitarla** si el clip se entiende sin ella (siempre con "todos lo aman", curas y garantías).
2. **Sustituirla** con voz generada si hace falta para entender: "apoya", "favorece", "acompaña". Nunca agregues un beneficio que ella no mencionó ni un dato que no esté en la etiqueta o en lo que dijo.
3. Palabra sexual suelta: silenciarla y tapar su subtítulo.

Cambiar solo el subtítulo no basta: la promesa tampoco debe oírse.

## 4. Voz generada
- Confirma que hay permiso de **cada doctora** para clonar su voz. Sin permiso, quita o silencia la frase.
- Muestra de 10 a 15 s limpia, de la misma doctora y del mismo live, sin música ni otra persona hablando.
- VoiceStudio con `voxcpm2`, gratis y local. Arráncalo desde `ED/vendor/VoiceStudio`, con `OMNIVOICE_DATA_DIR`, `OMNIVOICE_ENGINES_DIR` y `HF_HOME` en `ED/vendor/voicestudio-datos` (`/`, `/engines`, `/hf`):
  `uv run --no-sync uvicorn main:app --app-dir backend --host 127.0.0.1 --port 3900`
  No uses `dev-backend.mjs`: se reinicia solo y corta la generación.
- `POST /generate` con `text`, `language=es`, `engine=voxcpm2` y `ref_audio`. **No mandes `ref_text`**: se come las primeras palabras.
- Transcribe cada toma y comprueba que estén la primera y la última palabra. Iguala su volumen al original.
- Una toma a la vez. Junta las frases de todos los clips y genéralas seguidas mientras avanzas con lo demás.

## 5. Armado de cada clip
1. **Corte**: mide el volumen cada 30 ms en cada unión y transcribe el tramo cortado. No debe repetirse ni faltar una palabra al entrar o salir de la voz nueva.
2. **Formato**: 1080×1920. Deja fuera chat, corazones y botones del live sin tapar la cara ni el producto.
3. **Desenfoque** de objetos sensibles, como en `SKILL.md`.
4. **Subtítulos**: si el video ya los trae, se quedan. Si no trae, pon los normales del perfil.
5. **Gancho**: un título construido a partir de la idea más interesante del video (no tiene que ser lo que se oye; regla D de `mi-editor/proyectos/_cola/GUIA.md`), con el titular de dos letras, 2.2 s y sin subtítulos mientras está. Si el video trae otro título, nunca se tapa con difuminado visible: sigue la regla A de `mi-editor/proyectos/_cola/GUIA.md`.
6. **Voz nueva siempre sobre animación**, nunca sobre su boca: `BrollFrases` con el mockup oficial (nunca un recorte del video; reglas B y C de `mi-editor/proyectos/_cola/GUIA.md`), entrada en círculo, efectos de sonido y escena explicativa (`dia`, `noche`, `ciclo`) solo con datos de la etiqueta o dichos por ella.
7. **Frases destacadas arriba**: solo unas 5, con sonido, y 3 o 4 saltos de zoom: `npx tsx herramientas/capa-frases.ts frases.json salida.mp4` (ejemplo: `frases-p1-v6.json`).
8. **Cierre** del carrito naranja con `cierre.py`. Los zooms y las frases no deben tocarlo.

Ejemplos para adaptar, con tiempos y rutas de ese video: `voz/render-broll.ts`, `voz/montar-vox3.py`, `voz/broll-vox3.json`, `titulo.py`. Cópialos a la carpeta del proyecto nuevo; no edites los originales.

## 6. Comprobar y entregar
- Cada clip pasa la lectura previa y la comprobación automática de cortes (`SKILL.md`, sección 6b). Sin subagente de audio.
- Por clip: transcripción completa, cada unión por separado, cuadros del gancho, de las animaciones y del cierre, y duración de 45 s o menos.
- Repasa que no quede ninguna promesa en voz, subtítulos, frases destacadas o etiquetas.
- Copia a Descargas como `<producto>-live-<fecha>-clip-01-limpio.mp4`. Entrega la tabla de clips, las frases sustituidas (antes y ahora) y los tramos apartados. No publiques nada.
