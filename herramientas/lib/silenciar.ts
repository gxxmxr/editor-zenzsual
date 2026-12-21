/**
 * Lo sensible de un video: callar palabras y desenfocar zonas (notas-director.json → `silenciar` y `desenfocar`).
 * Lo aplica armar-edl.ts al armar la edición. Puro, salvo leerClaves (lee el archivo de desenfocar.py).
 *
 * Silenciar una palabra la calla en la voz Y la quita del subtítulo, todas las veces que se dice. Si no aparece en la
 * transcripción, o si está escrita en pantalla (titular, tarjeta…), se detiene: es mejor parar que dejarla pasar.
 */
import {existsSync, readFileSync} from 'node:fs';
import {relative, resolve, sep} from 'node:path';
import {DesenfoqueZona, type Edicion} from '../../src/esquema/edicion.ts';
import type {Notas} from './director/plan.ts';
import {limpiar, normalizar, type Palabra} from './director/texto.ts';
import {fallo} from './fallo.ts';

/** Aire que se calla de cada lado (con 0.06 se asomaba el final de "desvivir"; aprendizajes del estilo Zenzsual). */
export const AIRE_SILENCIO_S = 0.1;
/** Un subtítulo recortado por el titular se queda solo si dura al menos esto. */
const MIN_SUBTITULO_S = 4 / 30;

const QUE = 'silenciar palabras';
const fichas = (texto: string): string[] => texto.split(/\s+/).map((t) => normalizar(limpiar(t))).filter(Boolean);
const r3 = (x: number): number => Math.round(x * 1000) / 1000;

/** Dónde empieza cada aparición de la frase (posiciones en `lista`). */
function apariciones(lista: readonly string[], frase: readonly string[]): number[] {
	const salida: number[] = [];
	for (let k = 0; frase.length > 0 && k + frase.length <= lista.length; k++) if (frase.every((f, j) => lista[k + j] === f)) salida.push(k);
	return salida;
}

/** Los tramos que se callan (ya juntos si se enciman) y los índices `i` de las palabras que se quitan del subtítulo. */
export function planSilencios(palabras: readonly Palabra[], pedidos: Notas['silenciar'], duracion: number): {silencios: {desde: number; hasta: number}[]; indices: Set<number>} {
	const lista = palabras.map((p) => normalizar(limpiar(p.t)));
	const indices = new Set<number>();
	const tramos: {desde: number; hasta: number}[] = [];
	for (const pedido of pedidos) {
		const {texto, antes_s = AIRE_SILENCIO_S, despues_s = AIRE_SILENCIO_S} = typeof pedido === 'string' ? {texto: pedido} : pedido;
		const frase = fichas(texto);
		const veces = apariciones(lista, frase);
		if (veces.length === 0) throw fallo(QUE, `"${texto}" no aparece en la transcripción`, 'escríbela como sale en transcripcion-base.json (Whisper pudo oírla distinto) o quítala de notas-director.json → silenciar', 2);
		for (const k of veces) {
			const dichas = palabras.slice(k, k + frase.length);
			for (const p of dichas) indices.add(p.i);
			const tramo = {desde: Math.max(0, dichas[0].d - antes_s), hasta: Math.min(duracion, dichas[dichas.length - 1].h + despues_s)};
			if (!(tramo.desde < tramo.hasta)) throw fallo(QUE, `con ese antes_s y despues_s no queda nada que callar de "${texto}"`, 'súbelos en notas-director.json → silenciar', 2);
			tramos.push(tramo);
		}
	}
	tramos.sort((a, b) => a.desde - b.desde);
	const silencios: {desde: number; hasta: number}[] = [];
	for (const t of tramos) {
		const ultimo = silencios[silencios.length - 1];
		if (ultimo && t.desde <= ultimo.hasta) ultimo.hasta = Math.max(ultimo.hasta, t.hasta);
		else silencios.push({...t});
	}
	return {silencios: silencios.map((t) => ({desde: r3(t.desde), hasta: r3(t.hasta)})), indices};
}

/** Todo lo que la edición escribe en pantalla además de los subtítulos. */
function textosEnPantalla(e: Edicion): Array<[string, string]> {
	const textos: Array<[string, string]> = [];
	const juntar = (donde: string, v: unknown): void => {
		if (typeof v === 'string') textos.push([donde, v]);
		else if (Array.isArray(v)) v.forEach((x) => juntar(donde, x));
		else if (v && typeof v === 'object') Object.values(v).forEach((x) => juntar(donde, x));
	};
	juntar('el titular', e.titular?.texto);
	for (const t of e.tarjetas) juntar(`la tarjeta ${t.id}`, t.texto);
	for (const i of e.inserts) juntar(`el insert ${i.id}`, [i.texto, i.motion]);
	juntar('el texto vivo', e.texto_vivo?.elementos);
	return textos;
}

/** Calla las palabras pedidas y las quita de los subtítulos. Devuelve una edición nueva. */
export function aplicarSilencios(e: Edicion, palabras: readonly Palabra[], pedidos: Notas['silenciar']): Edicion {
	if (pedidos.length === 0) return e;
	const {silencios, indices} = planSilencios(palabras, pedidos, e.duracion_s);
	for (const pedido of pedidos) {
		const texto = typeof pedido === 'string' ? pedido : pedido.texto;
		const escrita = textosEnPantalla(e).find(([, t]) => apariciones(fichas(t), fichas(texto)).length > 0);
		if (escrita) throw fallo(QUE, `"${texto}" está escrita en ${escrita[0]}`, 'cambia ese texto en notas-director.json y vuelve a correr el director', 2);
	}
	const subtitulos = e.subtitulos.map((s) => ({...s, palabras: s.palabras.filter((p) => !indices.has(p.i))})).filter((s) => s.palabras.length > 0);
	return {...e, silencios, subtitulos, resaltar_palabras: e.resaltar_palabras.filter((i) => !indices.has(i))};
}

/** Mientras está el gancho de dos letras no hay subtítulos: quita los de ese tramo y recorta el que lo cruza. */
export function quitarSubtitulosDelGancho(e: Edicion): Edicion {
	const conDosLetras = Boolean((e.estilos.titular as {dos_letras?: unknown} | undefined)?.dos_letras);
	if (!e.titular || !conDosLetras) return e;
	const {desde, hasta} = e.titular;
	const subtitulos = e.subtitulos.flatMap((s) => {
		if (s.hasta <= desde || s.desde >= hasta) return [s];
		return s.hasta - hasta >= MIN_SUBTITULO_S - 1e-6 ? [{...s, desde: hasta}] : [];
	});
	return {...e, subtitulos};
}

/** Claves que dejó herramientas/py/desenfocar.py en la carpeta del proyecto. */
function leerClaves(archivo: string, dir: string): NonNullable<Edicion['desenfoques']>[number]['claves'] {
	const ruta = resolve(dir, archivo);
	if (!ruta.startsWith(resolve(dir) + sep)) throw fallo('desenfocar una zona', `${archivo} está fuera de la carpeta del proyecto`, 'guarda las claves dentro de proyectos/<slug>/', 2);
	if (!existsSync(ruta)) throw fallo('desenfocar una zona', `no existe ${relative(process.cwd(), ruta)}`, 'córrelo con herramientas/py/desenfocar.py', 2);
	let datos: unknown;
	try {
		datos = JSON.parse(readFileSync(ruta, 'utf8'));
	} catch (error) {
		throw fallo('desenfocar una zona', `${archivo} no es JSON válido`, 'vuelve a correr herramientas/py/desenfocar.py', 2, error);
	}
	const r = DesenfoqueZona.shape.claves.safeParse((datos as {claves?: unknown} | null)?.claves);
	if (!r.success) throw fallo('desenfocar una zona', `${archivo} no trae "claves" con t, x, y, w y h`, 'vuelve a correr herramientas/py/desenfocar.py', 2, r.error.issues);
	return r.data;
}

/** Pasa las zonas de las notas a la edición. Con una sola clave y sin `desde`/`hasta`, tapa todo el video. */
export function aplicarDesenfoques(e: Edicion, pedidos: Notas['desenfocar'], dir: string): Edicion {
	if (pedidos.length === 0) return e;
	const desenfoques = pedidos.map((p, n) => {
		const claves = p.claves ?? leerClaves(p.archivo!, dir);
		const una = claves.length === 1;
		return {
			id: `z${n + 1}`,
			desde: p.desde ?? (una ? 0 : claves[0].t),
			hasta: Math.min(e.duracion_s, p.hasta ?? (una ? e.duracion_s : claves[claves.length - 1].t + 1 / 30)),
			radio: p.radio ?? 45,
			claves,
		};
	});
	return {...e, desenfoques};
}
