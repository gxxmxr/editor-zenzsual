#!/usr/bin/env python3
"""
Sigue un objeto sensible en la toma base y escribe las claves para desenfocarlo (notas-director.json → desenfocar).
No toca el video: el desenfoque lo dibuja Remotion (src/reel/DesenfoqueZonas.tsx).

Uso (Windows: .venv\\Scripts\\python.exe):
	.venv/bin/python herramientas/py/desenfocar.py proyectos/<slug>/base.mp4 --caja X,Y,ANCHO,ALTO --en T \\
		--desde A --hasta B --salida proyectos/<slug>/desenfoque-1.json [--margen 1.25]

--caja: CENTRO, ancho y alto en base 1080×1920, tal como se ve el objeto en el segundo --en (entre --desde y --hasta).
Busca el objeto cuadro por cuadro hacia adelante y hacia atrás comparando su imagen; si un corte lo mueve de golpe, lo
busca en todo el cuadro. Donde el parecido baja de 0.6 la
caja crece y ese tramo sale en "dudosas": ahí hay que mirar los cuadros y, si hace falta, escribir `claves` a mano
(pasa si el objeto sale rápido del cuadro, gira o algo lo tapa).
Códigos de salida: 0 bien · 1 fallo interno · 2 argumentos o video inválidos.
"""
from __future__ import annotations

import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from comun import Argumentos, importar_numpy, salir_con_fallo  # noqa: E402

BASE_ANCHO = 1080
ANCHO_TRABAJO = 540
PARECIDO_MIN = 0.6
PARECIDO_LEJOS = 0.7
QUE = 'seguir el objeto'
USO = 'uso: desenfocar.py <base.mp4> --caja X,Y,ANCHO,ALTO --en T --desde A --hasta B --salida claves.json [--margen 1.25]'


def leer_opciones(argv: list[str]) -> dict:
	o = {'video': None, 'caja': None, 'en': None, 'desde': None, 'hasta': None, 'salida': None, 'margen': 1.25}
	a = Argumentos(argv, '--en 3.2')
	while a.hay():
		x = a.siguiente()
		if x == '--caja':
			try:
				o['caja'] = [float(v) for v in a.valor(x).split(',')]
			except ValueError:
				o['caja'] = None
			if not o['caja'] or len(o['caja']) != 4 or min(o['caja'][2:]) < 8:
				salir_con_fallo(QUE, '--caja lleva 4 números: centro x, centro y, ancho y alto', USO, 2)
		elif x in ('--en', '--desde', '--hasta', '--margen'):
			o[x[2:]] = a.numero(x)
		elif x == '--salida':
			o['salida'] = a.valor(x)
		elif x.startswith('--') or o['video']:
			salir_con_fallo(QUE, f'no conozco {x}', USO, 2)
		else:
			o['video'] = x
	if any(o[k] is None for k in o):
		salir_con_fallo(QUE, 'faltan argumentos', USO, 2)
	if not (0 <= o['desde'] <= o['en'] <= o['hasta']) or o['margen'] < 1:
		salir_con_fallo(QUE, '--en va entre --desde y --hasta, y --margen es 1 o más', USO, 2)
	return o


def leer_cuadros(cv2, o: dict) -> tuple[list, float, float, int]:
	"""Cuadros en gris del tramo, a ANCHO_TRABAJO; fps, escala base→trabajo y número del primer cuadro."""
	cap = cv2.VideoCapture(o['video'])
	fps = cap.get(cv2.CAP_PROP_FPS)
	if not cap.isOpened() or not fps:
		salir_con_fallo(QUE, f"no pude abrir {o['video']}", 'revisa la ruta', 2)
	primero, ultimo = int(round(o['desde'] * fps)), int(round(o['hasta'] * fps))
	cuadros = []
	for n in range(ultimo + 1):
		# Se leen en orden: saltar con CAP_PROP_POS_FRAMES no siempre cae en el cuadro exacto.
		if n < primero:
			if not cap.grab():
				break
			continue
		ok, img = cap.read()
		if not ok:
			break
		alto = int(round(img.shape[0] * ANCHO_TRABAJO / img.shape[1]))
		cuadros.append(cv2.cvtColor(cv2.resize(img, (ANCHO_TRABAJO, alto), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY))
	cap.release()
	if not cuadros:
		salir_con_fallo(QUE, 'el video no tiene cuadros en ese tramo', 'revisa --desde y --hasta', 2)
	return cuadros, fps, ANCHO_TRABAJO / BASE_ANCHO, primero


def recortar(img, caja):
	"""El pedazo de la caja que sí cae dentro del cuadro, con su centro real."""
	alto, ancho = img.shape[:2]
	x0, x1 = max(0, int(caja[0] - caja[2] / 2)), min(ancho, int(caja[0] + caja[2] / 2))
	y0, y1 = max(0, int(caja[1] - caja[3] / 2)), min(alto, int(caja[1] + caja[3] / 2))
	if x1 - x0 < 8 or y1 - y0 < 8:
		return None
	return img[y0:y1, x0:x1]


def buscar(cv2, img, modelo, caja, escalas, en_todo=False):
	"""Mejor lugar del modelo alrededor de la caja, o en todo el cuadro: (parecido, x, y, factor)."""
	mejor = (-1.0, caja[0], caja[1], 1.0)
	alto, ancho = img.shape[:2]
	radio = alto + ancho if en_todo else 0.6 * max(caja[2], caja[3]) + 24
	for f in escalas:
		m = cv2.resize(modelo, None, fx=f, fy=f, interpolation=cv2.INTER_LINEAR) if f != 1 else modelo
		mh, mw = m.shape[:2]
		x0, x1 = max(0, int(caja[0] - mw / 2 - radio)), min(ancho, int(caja[0] + mw / 2 + radio))
		y0, y1 = max(0, int(caja[1] - mh / 2 - radio)), min(alto, int(caja[1] + mh / 2 + radio))
		if x1 - x0 < mw or y1 - y0 < mh:
			continue
		r = cv2.matchTemplate(img[y0:y1, x0:x1], m, cv2.TM_CCOEFF_NORMED)
		_, valor, _, (px, py) = cv2.minMaxLoc(r)
		if valor > mejor[0]:
			mejor = (float(valor), x0 + px + mw / 2, y0 + py + mh / 2, f)
	return mejor


def seguir(cv2, cuadros, inicio: int, caja0, paso: int) -> dict:
	"""{cuadro: (x, y, w, h, parecido)} desde `inicio` hacia un lado. El modelo original manda; el último visto ayuda."""
	original = recortar(cuadros[inicio], caja0)
	if original is None:
		salir_con_fallo(QUE, 'la caja cae fuera del cuadro', 'revisa --caja (centro en base 1080×1920)', 2)
	reciente, escala, caja, salida = original, 1.0, list(caja0), {inicio: (*caja0, 1.0)}
	n = inicio + paso
	while 0 <= n < len(cuadros):
		img = cuadros[n]
		a = buscar(cv2, img, original, caja, [escala * f for f in (0.96, 1.0, 1.04)])
		b = buscar(cv2, img, reciente, caja, (1.0,))
		if max(a[0], b[0]) < PARECIDO_MIN:
			# Se perdió (un corte lo movió de golpe): se busca en todo el cuadro, pidiendo más parecido para no confundirlo.
			lejos = buscar(cv2, img, original, caja, (0.7, 0.8, 0.9, 1.0, 1.1, 1.2, 1.35), en_todo=True)
			if lejos[0] >= PARECIDO_LEJOS:
				a = lejos
		if a[0] >= PARECIDO_MIN:
			parecido, caja[0], caja[1], escala = a
		else:
			parecido = b[0]
			if parecido >= PARECIDO_MIN:
				caja[0], caja[1] = b[1], b[2]
		caja[2], caja[3] = caja0[2] * escala, caja0[3] * escala
		if parecido >= 0.8:
			nuevo = recortar(img, caja)
			if nuevo is not None:
				reciente = nuevo
		salida[n] = (*caja, parecido)
		n += paso
	return salida


def main() -> None:
	o = leer_opciones(sys.argv[1:])
	importar_numpy()
	try:
		import cv2  # noqa: PLC0415
	except ImportError:
		salir_con_fallo(QUE, 'falta OpenCV en el .venv', 'corre npx tsx herramientas/instalar.ts', 2)
	cuadros, fps, k, primero = leer_cuadros(cv2, o)
	inicio = min(len(cuadros) - 1, int(round(o['en'] * fps)) - primero)
	caja0 = [v * k for v in o['caja']]
	vistos = {**seguir(cv2, cuadros, inicio, caja0, -1), **seguir(cv2, cuadros, inicio, caja0, 1)}
	claves, dudosas, peor = [], [], 1.0
	for n in sorted(vistos):
		x, y, w, h, parecido = vistos[n]
		t = round((primero + n) / fps, 4)
		peor = min(peor, parecido)
		margen = o['margen']
		if parecido < PARECIDO_MIN:
			margen *= 1.5
			if dudosas and t - dudosas[-1][1] <= 1.5 / fps:
				dudosas[-1][1] = t
			else:
				dudosas.append([t, t])
		claves.append({'t': t, 'x': round(x / k, 1), 'y': round(y / k, 1), 'w': round(w / k * margen, 1), 'h': round(h / k * margen, 1)})
	with open(o['salida'], 'w', encoding='utf-8') as f:
		json.dump({'generado_por': 'herramientas/py/desenfocar.py', 'parecido_minimo': round(peor, 3), 'dudosas': dudosas, 'claves': claves}, f, ensure_ascii=False, indent='\t')
	print(f"Listo: {len(claves)} claves, parecido minimo {peor:.2f}, {len(dudosas)} tramo(s) dudoso(s) {dudosas if dudosas else ''}")


if __name__ == '__main__':
	main()
