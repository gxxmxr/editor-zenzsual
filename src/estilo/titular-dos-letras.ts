/**
 * Titular de gancho de dos letras (estilo Zenzsual TikTok): renglón 1 en Bebas Neue con sombra, renglón 2 en Impact
 * dentro de una caja de color. Dura poco (2.2 s), se va por corte y mientras está no hay subtítulos.
 *
 * Puro: sin React, sin Remotion y sin Node. Lo usan el dibujo (src/reel/TitularDosLetras.tsx) y las cajas que revisa
 * validar.ts (herramientas/layout.ts), cada uno con su propio medidor sobre los mismos archivos de fuente.
 */
import {RESORTES, resorte, type ConfigResorte} from './resorte';

export type LetraTitular = {ruta: string; familiaCss: string; altoMayuscula: number};

/** Bebas Neue es OFL. Impact es de Microsoft: se copia del Windows del creador, no se sube ni se comparte. */
export const LETRAS_TITULAR: Readonly<Record<'uno' | 'dos', LetraTitular>> = {
	uno: {ruta: 'biblioteca/fuentes/bebas-neue/BebasNeue-Regular.ttf', familiaCss: 'Editor Bebas Neue', altoMayuscula: 700 / 1000},
	dos: {ruta: 'biblioteca/fuentes/impact/Impact.ttf', familiaCss: 'Editor Impact', altoMayuscula: 1619 / 2048},
};

export type EstiloDosLetras = {
	hasta_s: number;
	color_1: string;
	color_sombra: string;
	color_2: string;
	color_caja: string;
	/** Alto de las mayúsculas de cada renglón (px base). */
	alto_1: number;
	alto_2: number;
	/** Aire entre el pie del renglón 1 y la caja. */
	separacion: number;
	relleno_x: number;
	relleno_y: number;
	radio: number;
	ancho_max: number;
};

/**
 * Medido en r1 y r2 (perfil.md): alturas de letra (n = 1) y alto de la caja (122 y 131 px, n = 2 → relleno 24).
 * SUPUESTOS, porque no quedaron medidos: separación, relleno a los lados, radio y forma de la sombra.
 */
export const DOS_LETRAS_POR_DEFECTO: EstiloDosLetras = {
	hasta_s: 2.2,
	color_1: '#FFFFFF',
	color_sombra: '#000000',
	color_2: '#D22161',
	color_caja: '#FFB8C9',
	alto_1: 81,
	alto_2: 79,
	separacion: 18,
	relleno_x: 30,
	relleno_y: 24,
	radio: 12,
	ancho_max: 810,
};

const COLOR = /^#[0-9A-Fa-f]{6}$/;

/** Junta lo que trae el estilo con lo de por defecto: solo campos conocidos y con el tipo correcto. */
export function resolverDosLetras(parcial: Record<string, unknown>): EstiloDosLetras {
	const salida: Record<string, unknown> = {...DOS_LETRAS_POR_DEFECTO};
	for (const [k, previo] of Object.entries(DOS_LETRAS_POR_DEFECTO)) {
		const v = parcial[k];
		if (typeof previo === 'string' && typeof v === 'string' && COLOR.test(v)) salida[k] = v.toUpperCase();
		if (typeof previo === 'number' && typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1080) salida[k] = v;
	}
	return salida as EstiloDosLetras;
}

type Medidor = (texto: string, tamano: number) => number;
export type RenglonTitular = {texto: string; tamano: number; base: number; ancho: number};
export type CajaPx = {x0: number; y0: number; x1: number; y1: number};
export type DisposicionDosLetras = {uno: RenglonTitular | null; dos: RenglonTitular; caja: CajaPx; total: CajaPx; k: number; x: number; y: number};

/** Los dos renglones en mayúsculas. Sin "\n", se parte en dos parejos por número de letras; una sola palabra va en la caja. */
export function renglonesDosLetras(texto: string): [string, string] {
	const lineas = texto
		.split(/\r?\n/)
		.map((l) => l.trim().replace(/\s+/g, ' '))
		.filter(Boolean)
		.map((l) => l.toLocaleUpperCase('es'));
	if (lineas.length >= 2) return [lineas[0], lineas.slice(1).join(' ')];
	const palabras = (lineas[0] ?? '').split(' ');
	let corte = 0;
	let mejor = Infinity;
	for (let k = 1; k < palabras.length; k++) {
		const dif = Math.abs(palabras.slice(0, k).join(' ').length - palabras.slice(k).join(' ').length);
		if (dif < mejor) [mejor, corte] = [dif, k];
	}
	return [palabras.slice(0, corte).join(' '), palabras.slice(corte).join(' ')];
}

/**
 * Dónde va cada cosa (px base). caja.x / caja.y = CENTRO del bloque completo; caja.escala = tamaño. Si un renglón no
 * cabe en ancho_max, se achica todo el bloque.
 */
export function disponerDosLetras(texto: string, e: EstiloDosLetras, pos: {x: number; y: number; escala?: number}, medirUno: Medidor, medirDos: Medidor): DisposicionDosLetras {
	const [t1, t2] = renglonesDosLetras(texto);
	const escala = pos.escala ?? 1;
	const tam1 = (e.alto_1 / LETRAS_TITULAR.uno.altoMayuscula) * escala;
	const tam2 = (e.alto_2 / LETRAS_TITULAR.dos.altoMayuscula) * escala;
	const w1 = t1 ? medirUno(t1, tam1) : 0;
	const w2 = medirDos(t2, tam2);
	const anchoNatural = Math.max(1, w1, w2 + 2 * e.relleno_x * escala);
	const k = Math.min(1, e.ancho_max / anchoNatural);
	const s = escala * k;
	const alto1 = t1 ? (e.alto_1 + e.separacion) * s : 0;
	const altoCaja = (e.alto_2 + 2 * e.relleno_y) * s;
	const y0 = pos.y - (alto1 + altoCaja) / 2;
	const medioCaja = (w2 * k) / 2 + e.relleno_x * s;
	const caja = {x0: pos.x - medioCaja, x1: pos.x + medioCaja, y0: y0 + alto1, y1: y0 + alto1 + altoCaja};
	const medio = Math.max(medioCaja, (w1 * k) / 2);
	return {
		uno: t1 ? {texto: t1, tamano: tam1 * k, base: y0 + e.alto_1 * s, ancho: w1 * k} : null,
		dos: {texto: t2, tamano: tam2 * k, base: caja.y1 - e.relleno_y * s, ancho: w2 * k},
		caja,
		total: {x0: pos.x - medio, x1: pos.x + medio, y0, y1: caja.y1},
		k,
		x: pos.x,
		y: pos.y,
	};
}

/** Cuadros de portada: el titular completo, para que la miniatura lo traiga (VI en 3 de 4 videos). */
export const CUADROS_PORTADA = 3;
/** Cuadros que tarda en crecer (MEDÍ, n = 2). */
export const CUADROS_ENTRADA = 13;
/** Resorte con 8.5 % de sobrepaso (MEDÍ, n = 2) y su pico en el cuadro 7. */
export const RESORTE_TITULAR: ConfigResorte = (() => {
	const l = Math.log(0.085);
	const zeta = -l / Math.sqrt(Math.PI ** 2 + l ** 2);
	const w0 = ((Math.PI / 7) * 30) / Math.sqrt(1 - zeta ** 2);
	const mass = RESORTES.vivo.mass;
	return {mass, stiffness: mass * w0 ** 2, damping: 2 * zeta * w0 * mass};
})();

/** Escala del titular en su cuadro local: 1 en la portada, luego crece desde 0 con rebote y se queda en 1. */
export function escalaTitular(cuadro: number): number {
	if (cuadro < CUADROS_PORTADA) return 1;
	const f = cuadro - CUADROS_PORTADA;
	return f >= CUADROS_ENTRADA ? 1 : resorte(f, RESORTE_TITULAR);
}
