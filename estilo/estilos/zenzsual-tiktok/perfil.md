# Estilo Zenzsual TikTok

Perfil vivo del estilo. **Manda sobre el borrador del director y sobre lo que diga `/editar` cuando choquen.** Lo que lee el código está en `perfil.json`, sección `motor`.

- **Estado:** aprobado (titular y subtítulos, 2026-12-16; falta probarlo en un crudo) · **Versión:** 1
- **De dónde sale:** 4 TikToks de @tusaludintima que pasó el creador (r1–r4, ver `fuentes.json`) y sus decisiones del 2026-12-16
- **Reel de referencia:** ninguno todavía
- **Etiquetas:** MEDÍ (herramienta, con n) · VI (visto en cuadros) · DECISIÓN (lo dijo el creador) · SUPUESTO · N/A

## Reglas vigentes

### Titular (gancho, al inicio)
- Dos renglones, mayúsculas. Renglón 1: **Bebas Neue, blanco con sombra negra**. Renglón 2: **Impact `#D22161` sobre caja `#FFB8C9`** (DECISIÓN).
- Centrado en x 540, y 1153 (MEDÍ, n=2). Dura 2.2 s (VI: ~2.3 s en r1, ~2.2 s en r2) y se va por corte.
- Abre con 3 cuadros de portada con el titular completo (VI, 3 de 4 videos) y luego entra creciendo en 13 cuadros con rebote de 8.5 % (MEDÍ, n=2).
- Mientras está el titular no hay subtítulos.

### Subtítulos
- **Rosa con borde blanco, palabra por palabra** (DECISIÓN). Montserrat ExtraBold, todo en minúsculas, también al iniciar frase (VI, 4 de 4 en r2), entran y salen por corte, sin animación (VI).
- Rosa `#ED0E5E` (MEDÍ en r2, n=2066 px; el creador no dio el código: SUPUESTO). Centro y 1200 (r2; en r1 va a 1097).

### Ritmo y cortes
- Velocidad ×1. Corta pausas de más de 0.3 s; los jump cuts van con el mismo encuadre, sin zoom (VI).
- B-roll a pantalla completa solo cuando ilustra lo que dice, con subtítulos encima (VI: 1 toma de 6.8 s en r2).
- Transición: destello cálido solo al volver del B-roll o cambiar de tema. Lo demás, corte seco.

### Tarjetas, stickers e íconos
- Casi nada: 1 tarjeta en 4 videos (r3, blanca redondeada, texto lavanda). No se ponen solas; se piden a mano.

### Frases clave animadas (referencia nombrada, 2026-12-17)
Referencia que pasó el creador: `WhatsApp Video 2026-12-17 at 17.48.47.mp4` (38.4 s, otra marca; se copia el LENGUAJE, no su contenido, marca ni cara). Análisis en `referencias/estilos/zenzsual-tiktok/whatsapp-2026-12-17/`.
- **Dos capas de texto a la vez** (VI): subtítulo chico palabra por palabra a la altura del pecho, y arriba de la cabeza una **frase clave** que es parte de la edición, no del habla.
- **La frase clave se arma por renglones** al ritmo de la voz y se queda hasta que termina la idea (VI: "este kit" → "en tu bolso" más grande → "te va a salvar" en píldora rosa). Cada renglón entra subiendo con desenfoque que se aclara; el bloque sale de golpe (VI, 4 cuadros/s).
- **Mezcla de letras** (VI): palo seco grueso en minúsculas + **palabra acento en letra manuscrita rosa** ("gel hidratante", "compañera", "rutas") + nombre de marca más grande en rosa.
- **Enumeraciones una palabra a la vez**, grandes y centradas arriba ("Roces" → "Humedad" → "Infecciones"): cada una entra desde abajo con desenfoque y reemplaza a la anterior (VI).
- **Flecha dibujada a mano** blanca que se traza señalando el producto (VI, 1 vez).
- **Aviso legal al final** sobre la toma desenfocada: "Este contenido es solo informativo…" (VI, 34–35 s). Sirve para el manual de claims.
- **Zoom de corte** entre plano abierto y cerrado (VI, 2 cortes detectados, MEDÍ umbral 0.3) y **cama musical suave** (MEDÍ: el piso en pausas queda a −29.7 dB contra −14.7 dB del habla, n=1 video). **Zoom de corte: SÍ** (DECISIÓN 2026-12-17). Música: sin decidir, sigue sin música.
- **Los subtítulos originales SE QUEDAN** (DECISIÓN 2026-12-18, corrige la del 17): arriba solo van las frases importantes que elige el director (pocas, en los momentos clave), no todo el guion.
- **La animación de Remotion lleva una parte explicativa** (DECISIÓN 2026-12-17): que muestre visualmente cómo se usan los productos, sin promesas de salud (manual de claims).
- Efectos de sonido exactos por entrada: N/A (no se pueden separar de las consonantes de la voz sin separar pistas; haría falta Demucs o el proyecto original).
- Volumen de la referencia: −12.1 LUFS, LRA 1.7 LU (MEDÍ, ffmpeg).

### Sonido
- Sin música de fondo evidente (MEDÍ por espectrograma, n=4). Efectos cortos solo en transición y en el cierre.

### Cierre
- "**Consíguelo** en el carrito naranja": toma desenfocada, NARANJA en `#FE6723` entrando grande, carrito y flecha (VI, r1 y r2). Siempre con tilde: r3 y r4 dicen "Consiguelo".

## Reglas de TikTok
Revisadas el 2026-12-16 en las páginas oficiales (enlaces abajo). **Nadie puede garantizar que un video no se restrinja**; esto baja el riesgo.

| Qué | Regla del estilo |
|---|---|
| Modelos de vulva o torsos con pecho en el fondo (r4 casi todo el video, r3 en la repisa) | Sacarlos del set. Si ya se grabó, desenfocar |
| Producto pélvico (r1 ya va desenfocado) | Desenfocar o enseñar la caja |
| "cuando está muy emocionada", "durante el encuentro", "disfrutar" (r3) | Evitar: insinúan. Silenciar o cortar |
| "rehabilita el suelo pélvico", "atrofia", "depura la orina", "protege el sistema urinario" (r1); "si estás con dolor… inflamada, este producto…" (r3) | Promesas de salud: no usarlas sin respaldo. Silenciar o cortar |
| "probados científicamente", "estudios clínicos", "lo puede tomar cualquier mujer" y las dosis por semana (r4) | No decirlas sin el estudio y el registro a la mano; las dosis, mejor en la etiqueta del producto. Silenciar o cortar |
| "ganas de desvivir al universo" (r4, ~94 s) | Alude a matar, aunque sea broma. Silenciar |
| Palabra silenciada | Se calla en el audio **y** se quita del subtítulo (`notas-director.json` → `silenciar`). En cada video, Claude propone la lista y el creador la aprueba |
| Imagen o voz hecha con IA | Prender la etiqueta de IA al publicar (r1 y r3 la llevan) |
| Vender producto propio | Prender "contenido comercial" al publicar |

Nombres suaves que ya usan y conviene mantener: "allá abajo", "zona íntima", "intimidad".

Fuentes: [temas sensibles](https://www.tiktok.com/community-guidelines/en/sensitive-mature-themes) · [integridad y autenticidad](https://www.tiktok.com/community-guidelines/en/integrity-authenticity) · [requisitos de Para ti](https://www.tiktok.com/community-guidelines/en/fyf-standards). Qué palabras o modelos concretos bloquea TikTok: N/A, las páginas no traen lista. La tabla es criterio mío sobre esas reglas.

### Promesas de salud (manual del creador)
Manda el manual `C:/Users/GIOMAR/Downloads/ZENZSUAL_Manual_Claims_Medicos_TikTok_Shop_USA.pdf` (v1.0, 2026-12-17): leerlo antes de editar.
- Callar la frase COMPLETA de la promesa y poner en el subtítulo una alternativa del manual ("apoya", "favorece", "acompaña"). No basta cambiar el verbo ni callar una palabra.
- Los tramos callados se acortan (~2 s por frase) y el subtítulo nuevo va en caja rosa, para tapar el viejo.
- Las frases con * del manual (energía, descanso) quedan "pendientes de validación" por producto: avisarlo al entregar.
- Síntomas contados con el producto en la mano: el manual los marca como riesgo aunque no haya promesa. Avisarlo.

## Lo que NO va
- Colores o letras fuera de las decididas, memes, stickers decorativos, música sin que el creador la pida.
- Copiar de las referencias la marca de agua, caras, voces o clips.

## Inventario de capas

| Capa | Qué hay | Etiqueta | En el editor |
|---|---|---|---|
| Cortes y jump cuts | Cortes fuertes: r1 1 · r2 4 · r3 1 · r4 8 detectados (pares del mismo destello) | MEDÍ, umbral 0.3 | Listo |
| Subtítulos | r1/r2: 1 palabra, rosa con borde blanco. r3/r4: blancos, frase que se acumula (no elegido) | VI | **Listo** |
| Titular | Dos letras con caja y rebote | MEDÍ, n=2 | **Listo** |
| Tarjetas | 1 en 4 videos | VI | Listo (a mano) |
| Stickers e íconos | Carrito y flecha, solo al cierre | VI | Falta |
| Tomas / B-roll | 1 toma (r2, 3.7–10.5 s) | VI | Listo |
| Zooms | Ninguno visto en 70 ráfagas | VI | Listo (apagado) |
| Transiciones | Destello cálido (r2) y rosado (r4), 3–10 cuadros | VI | Falta |
| Efectos de sonido | r1 en el cierre; r2 en transición y cierre; r3 campana en el cierre. Cuál es cada uno: N/A | MEDÍ el momento | Falta el archivo con licencia |
| Música | No aparece | MEDÍ | Nada que hacer |
| Color y encuadre | Plano medio fijo, luz cálida, producto en mano | VI | Listo |
| Gancho y CTA | Gancho: pregunta o negación. CTA: carrito naranja | VI | Gancho listo, cierre falta |

## Falta herramienta
1. ~~Desenfocar una zona~~: listo desde el 2026-12-17 (`desenfocar` en `notas-director.json`).
2. **Cierre del carrito naranja**: componente con fondo desenfocado, NARANJA que entra grande, carrito y flecha.
3. **Destello de luz**: capa cálida de 5 cuadros sobre el corte.

## Números de referencia

| Qué | Valor | n | Fuente |
|---|---|---|---|
| Habla | 225 / 197 / 189 / 163 palabras por minuto (r1/r2/r3/r4) | 4 videos, 694 palabras | Whisper turbo |
| Pausas de más de 0.3 s | 5 / 2 / 6 / 21; la mayor, 0.81 s (r4) | 4 videos | Whisper turbo (tiempos aproximados) |
| Alto de letra del titular | 81 px Bebas, 79 px Impact (base 1920) | 1 cuadro de r2 | píxeles |
| Caja del titular | 732 × 122 px (r1), 581 × 131 px (r2) | 2 | píxeles |
| Colores originales | caja `#FEB7C8`/`#FDB8C8`, letra `#BA1B50` | 2 | píxeles |
| Subtítulo | letra de 74 px, borde 6 px | 1 cuadro de r2 | comparado contra la muestra |
| Volumen | −18.9 / −18.5 / −16.6 / −15.9 LUFS; r4 satura (+1.4 dBFS) | 4 | ffmpeg |
| Medición automática de subtítulos y titular | N/A | — | `medir.ts` leyó la marca de agua y `medir-capas.ts` solo busca arriba; valen las medidas a mano |

## Historial de entrenamiento
- **2026-12-16:** "entiéndelos por el porqué están siendo las referencias que van a seguir el resto de los demás videos que vamos a empezar a generar."
- **2026-12-16:** "Si hay, de pronto, palabras y situaciones dentro de los videos que sean perjudiciales, vas a silenciarlas."
- **2026-12-16:** "está al inicio, vas a usar la primera fuente, Bebas New en color blanco con un sombreado negro. Y la segunda fuente es Impact con color (d22161) y el fondo va a ser un fondo rosadito (ffb8c9) y para subtitulos Rosa con borde blanco, palabra por palabra."
- **2026-12-16** (sobre la muestra `2026-12-16-prueba-flujo` v2): "Sí, los apruebo"
- **2026-12-17** (video "se te escapa la orina"): "Tienes que omitir esa parte de que sí, todos, todos aman esta oferta, todos los clientes aman este producto, cosas así relacionadas también." → cortar frases tipo "todo el que la prueba la ama".
- **2026-12-17** (fondo del mismo video): "las dos bulbas que se muestran ahí, en la parte central y en la parte de abajo, son lo único que debes estar tapando, como para que no se vea tan cargado de difuminación." → el florero y el maniquí quedan nítidos.
- **2026-12-17** (referencia de frases animadas): "no solamente se vean los subtítulos cuando está hablando, sino que también haya animaciones, viendo, entrando y saliendo, sonidos, y que sea más dinámico el video."
- **2026-12-17** (sobre la prueba de frases animadas): "el zoom y los saltos sí los podemos hacer […] la idea de los subtítulos en la parte de arriba es que sustituyan a los subtítulos que ya están […] resaltando las frases más importantes como están en el guion" y "agregues a esa escena una parte explicativa: algo que demuestre el funcionamiento de los productos y que sea también educativo visualmente".
- **2026-12-18** (sobre la v6): "No era que sustituyeras todos los subtítulos. […] cuando hubieran frases importantes de lo que ella quiere resaltar, pero los subtítulos originales déjalos. Elige tú lo que vas a resaltar." Y: al pasar a la animación se repetía "tenemos" y faltaba el "que" de "que apoyan": revisar la voz en cada corte.
- **2026-12-18**: "en los primeros 3 segundos, el título […] lo vamos a quitar. Vas a colocar, con el mismo estilo, lo que dice la doctora como título inicial […] a manera de gancho. Ya luego colocas los subtítulos normales" → el gancho es la primera frase de la doctora con el titular de dos letras. (Reemplazada más tarde el mismo día; ver la siguiente.)
- **2026-12-18** (título inicial): "no tiene que ser exactamente lo que diga el video, la idea de esos titulos es poner algo referente al video que llame la atencion desde el inicio, analiza lo que dice el video y construye un titulo con ese estilo que venimos manejando." → regla D de `proyectos/_cola/GUIA.md`.
- **2026-12-18** (PRIORIDAD): "cuando generas la voz y metes la animación, cortas la última palabra que está hablando la doctora […] Esto que tengas como prioridad: que las transiciones que vas a hacer con los audios que vas a estar generando sean limpias y correctas." → tiempos con `palabras.py`, revisión con `uniones.py`, pausa de 0.1 s antes de cada animación.
- **2026-12-18** (mockups): "cuando se mencionen los productos, también se muestren los mockups entrando animadamente y dándole ese efecto de promoción […] así ella lo esté mostrando en el video […] Solamente lo vas a hacer para productos que cumplan." → `biblioteca/productos`, bloque `producto`.
- **2026-12-18** (revisión de audio): "Al terminar cada video, despliega un subagente que revise todo el audio del video en los cortes […] cuidando siempre la continuidad de lo que dice la doctora: que no se corte una frase ni se pierda el contexto." → subagente `revisor-de-audio`. (Quitada más tarde el mismo día; ver la siguiente.)
- **2026-12-18** (sin revisión con subagente): "Quita la revisión de audio con el subagente en los próximos videos, porque tarda demasiado." → quedan la lectura previa del texto y `uniones.py`.
- **2026-12-18** (título viejo): "cuando vayas a ocultar un título que ya estaba y lo vayas a difuminar, ten muy presente que no se puede ver tanto el difuminado. O sea, deja el título los segundos que tenga el difuminado o pues mete animaciones, sí, pero así no." → regla A de `proyectos/_cola/GUIA.md`. No se aplica a los videos ya entregados.
- **2026-12-18** (animaciones): "quiero que te guíes mucho de la animación que hiciste en el video de ¿qué pasa en la menopausia? […] No tomes imágenes recortadas del video del producto. Siempre toma los mockups de la carpeta, y todas las animaciones van a ser de manera explicativa, visualmente" → reglas B y C de `proyectos/_cola/GUIA.md`.
- **2026-12-17** (menopausia, partes 1 y 2): "todas esas promesas de salud, de ayuda y todo eso. Vamos a cambiarlos como por 'apoya' […] Las podamos cambiar en el subtítulo por esas palabras […] y que entonces silenciemos esa parte del video."
