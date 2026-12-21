"""Borra subtítulos quemados de letra blanca con borde rosa (estilo Zenzsual) y rellena con lo de alrededor (inpaint).

Uso: python borrar-subtitulos.py entrada.mp4 salida.mp4 --tramos 66-350 407-534 [--franja 1180 1490] [--mascara-dbg carpeta]
  --tramos  rangos de cuadros [a-b) donde hay subtítulos del video (fuera de ellos el cuadro pasa igual)
  --franja  alto (px, base 1920) donde pueden estar los subtítulos
El audio se copia tal cual. Nunca pisa la salida.

Cómo detecta: el borde rosa saturado forma anillos alrededor de cada letra; se rellenan los huecos (la letra blanca) y
se quedan solo los grupos con forma de texto: alto de 25 a 190 px (hasta dos renglones) y poco relleno rosa (las etiquetas rosas de los
frascos y la decoración son manchas llenas y se descartan)."""
import argparse, os, subprocess, sys
import cv2, numpy as np

p = argparse.ArgumentParser()
p.add_argument('src'); p.add_argument('out')
p.add_argument('--tramos', nargs='+', required=True)
p.add_argument('--franja', nargs=2, type=int, default=[1180, 1490])
p.add_argument('--mascara-dbg')
a = p.parse_args()
if os.path.exists(a.out): sys.exit(f'Ya existe {a.out}; usa otro nombre.')
tramos = [tuple(map(int, t.split('-'))) for t in a.tramos]
dentro = lambda n: any(x <= n < y for x, y in tramos)
W, H = 1080, 1920; y0, y1 = a.franja


def mascara(img):
    b = img[y0:y1]
    hsv = cv2.cvtColor(b, cv2.COLOR_BGR2HSV)
    h, s, v = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    rosa = (((h >= 155) | (h <= 3)) & (s >= 110) & (v >= 150)).astype(np.uint8)
    rosa = cv2.morphologyEx(rosa, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    # Fuera manchas rosas llenas (bolitas de la decoración, etiquetas de frascos): el borde de una letra es un anillo
    # delgado; si no se quitan antes, se pegan a la frase y el grupo queda demasiado alto para parecer texto.
    nb, lb, sb, _ = cv2.connectedComponentsWithStats(rosa, 8)
    for i in range(1, nb):
        x, y, w, hh, area = sb[i]
        if min(w, hh) >= 14 and area / (w * hh) > 0.6: rosa[lb == i] = 0
    # Rellenar huecos (letra blanca encerrada por el borde).
    lleno = rosa.copy(); m = np.zeros((lleno.shape[0] + 2, lleno.shape[1] + 2), np.uint8)
    cv2.floodFill(lleno, m, (0, 0), 1)
    huecos = (lleno == 0).astype(np.uint8)
    blanco = (v >= 200) & (s <= 70)
    texto = rosa | (huecos & blanco).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(texto, np.ones((5, 9), np.uint8)), 8)
    out = np.zeros_like(texto)
    for i in range(1, n):
        x, y, w, hh, area = st[i]
        if not (25 <= hh <= 190 and w >= 30): continue
        comp = lab == i
        frac = rosa[comp].mean()
        if frac > 0.55: continue  # mancha rosa llena (etiqueta, decoración)
        out[comp & (texto > 0)] = 1
    out = cv2.dilate(out, np.ones((7, 7), np.uint8))
    full = np.zeros((H, W), np.uint8); full[y0:y1] = out * 255
    return full


rd = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', a.src, '-an', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], stdout=subprocess.PIPE)
wr = subprocess.Popen(['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-i', a.src,
                       '-map', '0:v', '-map', '1:a?', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:v', 'libx264', '-crf', '15', '-preset', 'fast',
                       '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'copy', a.out], stdin=subprocess.PIPE)
n = 0; tocados = 0
while True:
    q = rd.stdout.read(W * H * 3)
    if len(q) < W * H * 3: break
    f = np.frombuffer(q, np.uint8).reshape(H, W, 3)
    if dentro(n):
        mk = mascara(f)
        if mk.any():
            f = cv2.inpaint(f, mk, 9, cv2.INPAINT_TELEA); tocados += 1
            if a.mascara_dbg and n % 15 == 0:
                os.makedirs(a.mascara_dbg, exist_ok=True); cv2.imwrite(os.path.join(a.mascara_dbg, f'{n:05d}.png'), mk[y0:y1])
    wr.stdin.write(np.ascontiguousarray(f).tobytes()); n += 1
wr.stdin.close(); wr.wait()
print(f'Listo: {a.out} · {n} cuadros, {tocados} con subtítulo borrado')
