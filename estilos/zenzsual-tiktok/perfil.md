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

## Lo que NO va
- Colores o letras fuera de las decididas, zooms de edición, memes, stickers decorativos, música sin que el creador la pida.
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
1. **Desenfocar una zona** (modelos, producto): caja fija o seguida en el tiempo sobre la base.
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
