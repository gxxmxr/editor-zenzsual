---
name: editar
description: Limpia y recorta un video hablado para TikTok. Descarga el video (Drive o archivo local), silencia las palabras sexuales o sensibles, tapa sus subtítulos, desenfoca juguetes u objetos sensibles, difumina solo las vulvas en exhibición del estante de atrás (no el resto del fondo), lo recorta a la duración pedida, lo cierra con la animación y el sonido de "Consíguelo en el carrito naranja" y entrega el MP4 comprobado. También saca de un live largo varios clips de máximo 45 s donde la doctora muestra y explica un producto, con frases no permitidas sustituidas por voz generada y animaciones. Usar con /editar <link o archivo> [duración] [notas].
model: claude-opus-5-5
argument-hint: "<link de Drive o archivo> [duración, ej. 45s] [qué silenciar o desenfocar]"
---

# /editar

Responde en español, en lenguaje sencillo.

## 0. Qué camino seguir
Esta es la única skill `/editar`; vale también dentro de `C:/Users/GIOMAR/Editor/mi-editor`.

**Si es un crudo sin editar** (sin cortes ni subtítulos), usa las etapas del proyecto: `npx tsx herramientas/editar.ts <crudo>` desde mi-editor, explicadas en su `CLAUDE.md`, con el estilo `zenzsual-tiktok`.

**Si es un live** (o un video largo del que se piden varios clips), sigue [referencias/lives.md](referencias/lives.md). Ese archivo manda en la selección, la voz, las animaciones y las frases; de aquí se usan el desenfoque, el cierre y las comprobaciones.

## 1. Preparar
- Trabaja en una carpeta nueva por video. Nunca modifiques el original ni pises una salida anterior.
- Link de Drive: `curl -L -o original.mp4 "https://drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t"`. Confirma con `ffprobe` que bajó un video y no una página web.
- Si existe `C:\Users\GIOMAR\Editor\mi-editor\estilos\zenzsual-tiktok\perfil.md`, lee "Reglas de TikTok".
- Transcribe:
  `ffmpeg -i original.mp4 -ac 1 -ar 16000 audio.wav`
  `python <skill>/scripts/transcribir.py audio.wav palabras.json`
- Saca una hoja de cuadros (uno cada 2 s, con su tiempo anotado aparte) y mírala: subtítulos pegados, juguetes, modelos anatómicos, textos.

## 2. Una sola pregunta, con todo junto
Propón y espera el sí (AskUserQuestion), sin repetir lo que ya haya dicho el usuario:
- **Palabras a silenciar**, con su tiempo. Di si son explícitas o solo insinúan. Conserva "zona íntima", "allá abajo" e "intimidad" salvo que pida lo contrario.
- **Qué desenfocar**: nombra cada objeto visible (dispositivo, pieza tejida, modelo de pelvis) y en qué segundos sale.
- **Duración y guion del corte**, si pidió recortar: las frases que se quedan.

## 3. Elegir el corte
- Estructura: gancho, problema, producto y cómo funciona, cierre. Elimina repeticiones y rodeos.
- Corta en pausas entre frases completas, sin cambiar el sentido ni el orden. Apunta a la duración pedida, ±1 s.
- No dejes una frase sin sentido por lo silenciado; mejor quitarla entera. Conserva la llamada a la acción del final.

## 4. Armar `plan.json`
Todos los tiempos son segundos del video ORIGINAL; coordenadas en píxeles del video.
```json
{
  "conservar": [[0.0, 4.33], [18.9, 30.1]],
  "silenciar": [[3.37, 4.33]],
  "desenfocar": [
    {"claves": [[3.36, 396, 1135, 290, 130], [4.2, 396, 1135, 290, 130]]}
  ]
}
```
- `conservar`: tramos que quedan; omítelo para no recortar.
- `silenciar`: revisa los bordes con el volumen cada 30 ms; los tiempos de Whisper se corren. Incluye el primer sonido de la palabra (un corte 2 cuadros tarde dejó oír la "vi" de "vibración").
- `desenfocar`: `[t, x, y, ancho, alto]`. Entre claves la caja se mueve en línea recta. Subtítulo fijo: dos claves iguales. Objeto en la mano: una clave cada 0.2 s o menos si se mueve rápido, con margen; un bloque por aparición.

## 5. Renderizar
`python <skill>/scripts/aplicar.py original.mp4 plan.json salida.mp4`

Este es el camino normal porque es rápido. Usa CapCut solo si el usuario lo pide: importa el resultado en un proyecto nuevo, no toques los suyos, deja marcada la casilla "Video" al exportar y desactiva "Sincronizar con el espacio".

### Objetos sensibles en el fondo (cámara fija)
**No se desenfoca el fondo entero.** Se revisa qué hay en el estante, la pared y la mesa, y se difuminan solo las vulvas en exhibición. Lo demás queda nítido.
- Se difuminan solo las vulvas en exhibición: de silicona, tejidas o en modelos de pelvis (solo la parte de la vulva). Si no hay ninguna, no se toca el fondo.
- Quedan nítidos salvo que se pida otra cosa: maniquí anatómico, jarrón con ejercitadores, cuadros, cremas y repisa. Si alguno parece riesgoso, menciónalo al entregar, no lo difumines por tu cuenta.
- En `zona.json` pon un contorno en `objetos` por cada uno, ajustado a su forma. El formato está al inicio del script.
- `python <skill>/scripts/fondo.py original.mp4 zona.json fondo.mp4 --prueba`, mira `fondo.mp4.png` y luego sin `--prueba`. Sale sin audio: únelo después.
- La persona, los productos y los subtítulos que pasan por delante siguen nítidos; sigue zooms digitales y destellos.
- Necesita OpenCV: usa `C:/Users/GIOMAR/Editor/mi-editor/.venv/Scripts/python.exe`.
- Si el objeto está en la mano o la cámara se mueve, usa `desenfocar` en `plan.json`.

## 5b. Final obligatorio: carrito naranja
Todos los videos cierran con esta animación de 3,1 s (fondo borroso, "CONSÍGUELO EN EL CARRITO" letra por letra, "NARANJA" que cae, clic en el carrito, flecha que rebota, con su sonido), sacada de los videos de referencia de la cuenta.
`<python con OpenCV> <skill>/scripts/cierre.py cuerpo.mp4 salida.mp4 --fondo SEG --texto Y0 Y1`
- Va después de la última frase completa. `--fondo`: segundo donde se vea bien el producto; `--texto`: franja de los subtítulos, para que no se adivinen detrás.
- Quita antes cualquier otra llamada a la acción: teléfono, WhatsApp, página web o "contáctate con nuestro equipo", en voz y en pantalla. Solo debe quedar la del carrito naranja.
- Si la duración pedida es fija (por ejemplo 45 s), los 3,1 s cuentan dentro de ella.
- No lo pongas solo si se pide otro final (por ejemplo, el sticker rosa).

## 6. Comprobar antes de entregar
- Transcribe la salida otra vez, completa y por tramos alrededor de cada silencio. Si se oye un resto, adelanta o alarga el corte y repite.
- Mira cuadros cada 0.25 s donde hay desenfoque: si el objeto o el subtítulo se asoma en alguno, corrige las claves.
- Mira el final cuadro a cuadro en una hoja y confirma que suena.
- Confirma duración, 1080×1920 y que los cortes no parten palabras.

## 6b. Lectura previa y comprobación de cortes
1. **Antes de armar**, lee una sola vez el texto completo que va a quedar. Confirma que cada frase cierra, que no se quitaron advertencias ("ve al médico", "no trata ni cura", "solo uso externo", "puede arder") y que el número de productos cuadra. Cuida la continuidad de lo que dice la doctora: si una unión no queda limpia, conserva la frase completa o quítala completa.
2. **Cortes:** `uniones.py` debe decir TODO LIMPIO antes de armar y sobre el video final. Si marca FALLA, corrige y repite.
3. Entrega directo. No lances el subagente `revisor-de-audio`: la usuaria lo quitó el 2026-12-18 porque tardaba demasiado. Solo se usa si ella lo pide.

La meta es que el video conserve el contexto y transmita el mensaje con claridad.

En mi-editor, los cortes se sacan con `herramientas/py/palabras.py` y el video se arma con `herramientas/py/armar-rapido.py` (`revisar`, `probar`, `final`) (detalles en `proyectos/_cola/GUIA.md`): no uses los tiempos por palabra normales de Whisper, se adelantan hasta 0.6 s y parten la última palabra.

## 7. Entregar
Copia el final a Descargas con un nombre claro terminado en `-limpio`, sin reemplazar otro. Di dónde está, qué se silenció, qué se desenfocó y qué se quitó. Aclara que nadie puede garantizar que TikTok no lo restrinja y señala lo sensible que siga visible. No publiques nada.
