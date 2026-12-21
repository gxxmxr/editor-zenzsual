# ESTADO

Estado: Fases 0 y 1 listas; estilo `zenzsual-tiktok` recuperado y activo. Listo para editar el primer video.

## Qué se hizo

- Fase 0: instalación completa; doctor con todo lo obligatorio en verde. Whisper turbo y Chromium probados.
- 2026-12-17 · Fase 1: `creador.json` llenado con lo que dice `estilos/zenzsual-tiktok/` (TikTok, @tusaludintima). SUPUESTO: nombre "Zenzsual", tomado del campo `cuenta`. Sin marca.md.
- 2026-12-17 · Pedido F: estilo `zenzsual-tiktok` recuperado en `estilo/estilos/` (titular de dos letras, subtítulos rosas, silenciar, desenfocar) y activo en `creador.json`. Muestra: `proyectos/2026-12-17-prueba-zenzsual/salida/final-v2.mp4`. Pruebas: 18 nuevas pasan; las 34 que ya fallaban en Windows siguen igual.

- 2026-12-17 · Primer video real, `2026-12-17-despues-de-vagiyoga`: v3 con cierre del carrito (`salida/final-v3-carrito.mp4`, 39.3 s). v3 = v2 con el audio callado en 30.30–30.50 s (ffmpeg, no está en la edición JSON).

- 2026-12-17 · `2026-12-17-se-te-escapa-la-orina` (final-2.mp4, 32.9 s) y `2026-12-17-nuevo-dos-partes` (menopausia: final-p1.mp4 43.2 s y final-p2.mp4 42.2 s), limpios y con cierre del carrito. Copias en Descargas.

- 2026-12-17 · Menopausia v2 según el manual de claims: `final-p1-v2.mp4` (35.8 s) y `final-p2-v2.mp4` (40.3 s). Los tramos callados y sus textos están en `claims-p1.json` y `claims-p2.json`.

## Qué sigue

- Los 37 videos de la carpeta de Drive del 2026-12-17 ya vienen editados: se les hace limpieza, no edición desde cero. Decidir con el creador cuáles siguen.
- Editar el primer crudo real (pedido C): confirmar ahí los supuestos del titular y el lugar de las capas con la cara. Gemini: después.
- El cierre del carrito naranja sale de la skill personal `/editar` (`scripts/cierre.py`). Falta por construir: destello de luz.

## Decisiones

- 2026-12-18 · Cola 1ryjxF: `final-v2.mp4` → Editados Cloud `toallitas-intimas-ph-adulto-limpio.mp4` (45.0 s), entregado directo, `uniones.py` TODO LIMPIO. Título "¿TOALLITAS DE BEBÉ / EN TU ZONA ÍNTIMA?"; título viejo cubierto con animación; tres escenas nuevas en `src/reel/motion/EscenasUso.tsx`.

- 2026-12-18 · Cola 1IjJp8: `final-v2.mp4` → Editados Cloud `gel-long-lasting-no-solo-menopausia-limpio.mp4` (44.2 s, -15.6 LUFS, uniones TODO LIMPIO). Título "NO SOLO PASA / EN LA MENOPAUSIA"; 4 escenas nuevas en `src/reel/motion/EscenasUso.tsx`.

- 2026-12-18 · Cola: `kit-rehidratacion-3-pasos-limpio.mp4` (43.5 s) en Editados Cloud, entregado directo, voz TODO LIMPIO. Escenas nuevas `cuatro` y `dormir` en `src/reel/motion/EscenasUso.tsx`.
- 2026-12-18 · Cola: `lavado-intimo-adelante-hacia-atras-limpio.mp4` (41.8 s) en Editados Cloud, entregado directo, `uniones.py` TODO LIMPIO. Escena nueva `cercania` en `src/reel/motion/EscenasUso.tsx`. Comparte la parte final con `2026-12-18-1wS8Yy`.
- 2026-12-18 · Armado rápido: `herramientas/py/armar-rapido.py` (`revisar`, `probar`, `final`) con `herramientas/partes-remotion.ts`; guarda las piezas en `partes/` y solo rehace lo que cambió. Mismo clip, misma computadora: antes 468 s; ahora 281 s el primer armado y 85 a 216 s una corrección. Imagen y audio equivalentes al método anterior (diferencia media 1.6 de 255). `armar-clip.py` se conserva sin usar. Con batería o con dos armados a la vez todo tarda mucho más.
- 2026-12-18 · Cola: `cuidado-intimo-verano-limpio.mp4` (43.0 s) en Editados Cloud, entregado directo, `uniones.py` TODO LIMPIO. Título viejo cubierto con animación; escenas nuevas `verano`, `direccion` y `enjuague` en `src/reel/motion/EscenasUso.tsx`.
- 2026-12-18 · Cola: `Kit-antes-y-despues-espuma-toallitas-gel-limpio.mp4` (44.1 s) en Editados Cloud, entregado directo, `uniones.py` TODO LIMPIO. Primer video con las reglas A a D; escenas nuevas en `src/reel/motion/EscenasUso.tsx`.
- 2026-12-18 · Pedido de la usuaria: se quita la revisión con el subagente `revisor-de-audio` y su ronda de correcciones, porque tardaba demasiado. Cuando el editor termina, se entrega. Quedan la lectura previa del texto (una vez, antes de armar) y `uniones.py`. El subagente no se borró; se usa solo si ella lo pide. Cambiado en la tarea `links-para-editar`, `_cola/GUIA.md`, la skill `/editar` (`SKILL.md`, `lives.md`), `editor-de-video.md`, la descripción de `revisor-de-audio.md` y el perfil.
- 2026-12-18 · Título inicial: se construye un gancho sobre la idea del video, ya no se copia la primera frase (regla D de la guía). Mockups de Happy Pee y Zenbiotic listos en `biblioteca/productos/`. Solo para videos nuevos.
- 2026-12-18 · Reglas nuevas de la usuaria para los próximos videos (los entregados no se tocan): título viejo sin difuminado visible, animaciones explicativas como "¿Qué pasa en la menopausia?" y solo mockups oficiales. Están en `proyectos/_cola/GUIA.md`, reglas A, B y C.
- 2026-12-18 · Cola "Links para editar": `Kit-rehidratacion-rutina-doctora-limpio.mp4` (30.9 s) en Editados Cloud, revisión de audio PASA. Mockup de Long Lasting agregado a `biblioteca/productos/`.
- 2026-12-18 · Cola: `kit-balance-ph-limpio.mp4` (44.9 s) en Editados Cloud; la revisión NO PASA en v2 (faltaban médico y "no cura"), corregido en v3. Sin Zenbiotic por el tope de 45 s.
- 2026-12-18 · Cola: `kit-rehidratacion-ardor-limpio.mp4` (42.6 s) en Editados Cloud; la revisión NO PASA en v3 (frases sin cerrar, conteo de productos), corregido en v6.
- 2026-12-18 · Cola: `kit-happy-pee-zenbiotic-limpio.mp4` (44.5 s) en Editados Cloud; la revisión NO PASA en v3 (final sin referencia), corregido en v4. Faltan mockups de Happy Pee y Zenbiotic.
- 2026-12-18 · Cola: `vagiyoga-suelo-pelvico-manual-limpio.mp4` (43.4 s) en Editados Cloud, revisión de audio PASA.
- 2026-12-18 · Pedido de la usuaria: la tarea "links-para-editar" hace un solo video por corrida.
- 2026-12-18 · Los 4 videos rehechos con uniones limpias y mockups, todos aprobados por el subagente `revisor-de-audio`: `Suelo-pelvico-4-productos-limpio-2.mp4` (v4), `Kit-hidratacion-RenoVa-limpio-2.mp4` (v8, 2 rondas), `Menopausia-parte-1-v12.mp4`, `Menopausia-parte-2-v12.mp4`. Las versiones anteriores de esos videos quedan descartadas.
- 2026-12-18 · Causa del corte de la última palabra: los tiempos normales de Whisper se adelantan hasta 0.6 s. Herramientas nuevas en `herramientas/py/`: `palabras.py` (tiempos reales), `uniones.py` (comprobación), `montar-clip.py` y `armar-clip.py` (armado completo), `revisar-audio.py` (evidencia para el revisor).
- 2026-12-18 · Mockups oficiales en `biblioteca/productos/` (bloque `producto` de `CapaFrases`). Faltan Happy Pee y Long Lasting.
- 2026-12-18 · (Anulada el mismo día: ya no se usa el subagente de audio.) Cada video pasaba por `revisor-de-audio` antes de entregarse. Tarea `links-para-editar` en Sonnet 5.5; editor siempre en Opus 5.5 (`~/.claude/agents/editor-de-video.md`).


- 2026-12-18 · Suelo pélvico, 4 productos (`proyectos/2026-12-18-nuevo/final-v2.mp4` → Descargas `Suelo-pelvico-4-productos-limpio.mp4`, 44.9 s, −15.7 LUFS) y Kit de hidratación RenoVa (`proyectos/2026-12-18-segundo/final-v2.mp4` → Descargas `Kit-hidratacion-RenoVa-limpio.mp4`, 42.0 s, −16.0 LUFS). Sin voz clonada: es otra doctora y no hay permiso confirmado; las promesas se quitaron con cortes y la animación lleva su voz real. Nueva escena `caja` en `BrollFrases` (manual o ingredientes).
- 2026-12-18 · Rutina `links-para-editar`: cada 30 min lee el Google Doc "Links para editar" y edita los links nuevos. Cola y registro en `proyectos/_cola/cola.py` y `registro.json`; reglas en `proyectos/_cola/GUIA.md`.
- 2026-12-18 · El live completo de resequedad queda FUERA por decisión de la creadora; los videos llegan ya cortados. `proyectos/2026-12-18-live-resequedad` solo tiene audio y cuadros de prueba.


- 2026-12-18 · Menopausia parte 1 v9 (`final-p1-v9.mp4` → Descargas `Menopausia-parte-1-v9.mp4`, 35.0 s, −15.6 LUFS): se quitó el gancho original "¿Sabes por qué en la menopausia…" (`inicio-v4.py`: placa de cuadros ya limpios + destello cambiado por cuadros vecinos) y va el titular de dos letras "¿QUÉ PASA EN / LA MENOPAUSIA?" 2.2 s, sin subtítulos mientras está; después, subtítulos originales + 5 frases destacadas + zooms. Titular centrado en y 1320 (no 1153) para tapar la zona del recuadro viejo.


- 2026-12-18 · Menopausia parte 1 v7 (`final-p1-v7.mp4` → Descargas `Menopausia-parte-1-v7.mp4`, 35.0 s, −15.6 LUFS): corte antes de la voz nueva en 12.27 s (ya no repite "tenemos"), toma larga regenerada con "que apoyan" completo, subtítulos originales intactos, arriba solo 5 frases destacadas (`frases-p1-v4.json`) y 4 zooms. La v6 (subtítulos reemplazados) queda descartada. VoiceStudio ahora se arranca sin recarga (ver aprendizajes).


- 2026-12-18 · Menopausia parte 1 v6 (`final-p1-v6.mp4` → Descargas `Menopausia-parte-1-v6.mp4`, 35.2 s, −15.4 LUFS): subtítulos rosas del video borrados con `herramientas/py/borrar-subtitulos.py` (borde rosa → inpaint) y el gancho blanco del inicio con `placa-inicio.py` (placa mediana); guion completo arriba con `CapaFrases` (`frases-p1-v3.json`), 4 saltos de zoom (nuevo campo `zooms`), y B-roll con parte explicativa (`BrollFrases`: escenas `dia`/`noche`/`ciclo`, chip del cuándo y etiquetas del frasco). El cuándo sale de la doctora en la parte 2 ("cada noche… Bye Bye Menopause", "con el desayuno… LibiZenzs"); las etiquetas, de las fotos oficiales (90 cápsulas; sin hormonas, sin melatonina, vegano).


- 2026-12-17 · Referencia nombrada de frases animadas (WhatsApp 17.48.47) analizada en `referencias/estilos/zenzsual-tiktok/whatsapp-2026-12-17/` y anotada en el perfil. Nueva capa `CapaFrases` (`src/estilo/capa-frases.ts`, `src/reel/motion/CapaFrases.tsx`, `herramientas/capa-frases.ts <frases.json> <salida>`, prueba `pruebas/unit/capa-frases.test.ts`): pila de renglones, lista de palabras, acento manuscrito (Caveat), marca, flecha, aviso final, cada uno con su efecto de sonido. Prueba: `final-p1-frases2.mp4` → Descargas `Menopausia-parte-1-frases-animadas.mp4`. Pendiente que la creadora decida si se usan los zooms de corte y la música suave de la referencia.


- 2026-12-17 · Menopausia parte 2 con voz VoxCPM2 y animación: `final-p2-anim1.mp4` → Descargas `Menopausia-parte-2-animaciones.mp4` (39.7 s, -15.3 LUFS). Se cortó en el tramo callado (34.3 s de claims-p2t) y se puso "Y esto es parte de mi rutina de bienestar" animado. Script: `voz/montar-p2.py`.


- 2026-12-17 · La creadora aprobó la voz VoxCPM2 ("Sí, úsala"). Menopausia parte 1 v3 (`final-p1-anim3.mp4` → Descargas `Menopausia-parte-1-animaciones-v3.mp4`, 35.2 s, -15.7 LUFS) usa VoxCPM2 en las dos frases nuevas, con 0 créditos. Lección: con frases cortas, clonar CON la transcripción de la muestra se comió "tenemos que" (3 de 3 intentos); SIN transcripción salió completa. El servidor de VoiceStudio en modo dev se reinicia solo a veces, así que hay que reintentar si da 000 o 503.


- 2026-12-17 · MOSS-TTS-Nano descartado: la creadora dijo que la voz clonada "no se parece". Instalado VoxCPM2 (Apache-2.0, modelo openbmb/VoxCPM2 de 4.96 GB) en VoiceStudio; en procesador tarda unos 6.4 min por 8.5 s de audio.


- 2026-12-17 · VoiceStudio 0.6.1 (AGPL-3.0) en `vendor/VoiceStudio`, datos y modelos en `vendor/voicestudio-datos` (fuera de git). Motor de voz: MOSS-TTS-Nano (Apache-2.0). Se descartó OmniVoice por licencia no comercial (CC-BY-NC). Servidor: `bun scripts/dev-backend.mjs` con OMNIVOICE_DATA_DIR, OMNIVOICE_ENGINES_DIR y HF_HOME apuntando a `vendor/voicestudio-datos`; responde en http://127.0.0.1:3900.
- 2026-12-17 · Paper Shaders: `@paper-design/shaders-react` 0.0.84 fijo (Apache-2.0) para fondos animados en Remotion.


- 2026-12-16 · MODO CLASE de Whisper: se usa `ggml-large-v3-turbo-q5_0.bin` (574 MB) con `EDITOR_WHISPER_MODELO` en `.claude/settings.json`. Los tiempos por palabra pueden correrse un poco (la calibración es de large-v3).
- Parche 1 · `herramientas/transcribir.ts`: `--dtw` usa `large.v3.turbo` si el modelo es turbo; si no, `large.v3`.
- Parche 2 · `herramientas/doctor.ts`: el tamaño mínimo del modelo baja a 500 MB si es turbo; si no, 2.9 GB.
- Para volver a la calidad máxima: borrar ese `env` y correr `npx tsx herramientas/instalar.ts --si` (baja large-v3, 3.1 GB).
- Parche 3 · `herramientas/lib/fuentes-ofl.ts`: acepta en Windows las huellas propias de 3 archivos de Inter. La fuente original sí pasa su sha256; medido: mismos glifos y anchos, contorno a 1 unidad de 2048 como máximo.
- Chromium de Playwright: el instalador agota el tiempo de espera en este equipo, así que se bajó el zip oficial con curl. Además, lo que la app de Claude crea directo en AppData\Local queda en una copia privada y Chromium no arranca: hay que instalarlo desde el panel Terminal.
- 2026-12-17 · La carpeta que lee la herramienta es `estilo/estilos/`. `estilos/` (arriba) es la copia original del creador: no se toca.
- 2026-12-17 · Parche 4 · `herramientas/editar.ts` y `render.ts`: arreglos para que corran en Windows sin permisos de administrador.
