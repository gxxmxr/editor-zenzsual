/**
 * Capa de frases clave animadas sobre un video ya editado (lenguaje tomado de la referencia nombrada del 2026-12-17,
 * ver estilo/estilos/zenzsual-tiktok/perfil.md → "Frases clave animadas"). Aquí va lo puro: tipos, validación y en qué
 * cuadro suena cada efecto. El dibujo está en src/reel/motion/CapaFrases.tsx. Tiempos en segundos del video.
 */

/** base: palo seco blanco en minúsculas · grande: igual, más grande · acento: manuscrita rosa · pildora: blanco sobre
 *  píldora rosa · marca: nombre de marca grande en rosa. */
export type EstiloRenglon = 'base' | 'grande' | 'acento' | 'pildora' | 'marca';
export type Renglon = {t: string; d: number; estilo?: EstiloRenglon};

export type BloquePila = {tipo: 'pila'; hasta: number; y?: number; renglones: Renglon[]};
export type BloqueLista = {tipo: 'lista'; hasta: number; y?: number; palabras: {t: string; d: number}[]};
export type BloqueFlecha = {tipo: 'flecha'; desde: number; hasta: number; x: number; y: number; angulo?: number; espejo?: boolean};
export type BloqueAviso = {tipo: 'aviso'; desde: number; hasta: number; texto: string};
/** Mockup oficial que entra con efecto de promoción cuando ella nombra el producto. (x, y) es su centro. */
export type BloqueProducto = {tipo: 'producto'; desde: number; hasta: number; src: string; x?: number; y?: number; alto?: number; nombre?: string};
export type Bloque = BloquePila | BloqueLista | BloqueFlecha | BloqueAviso | BloqueProducto;

/** Salto de zoom (corte seco, como en la referencia): de `desde` a `hasta` el video se ve a `escala`, centrado en
 *  (cx, cy) de la base 1080×1920 (por defecto la cara), y se acerca 2 % más despacio mientras dura. */
export type Zoom = {desde: number; hasta: number; escala: number; cx?: number; cy?: number};

export type PropsCapaFrases = {
	/** Ruta dentro de public/ (por ejemplo p/<slug>/final.mp4). */
	video: string;
	duracion_s: number;
	/** Carpeta dentro de public/ con los wav de efectos; sin ella no suena nada. */
	sfx?: string;
	/** Volumen de los efectos en dB (por defecto −14). */
	sfx_db?: number;
	bloques: Bloque[];
	zooms?: Zoom[];
};

export const CARA = {cx: 540, cy: 620};

/** Escala y centro del video en el tiempo t (s). Sin zoom activo: 1. */
export function zoomEn(zooms: Zoom[] | undefined, t: number): {escala: number; cx: number; cy: number} {
	const z = zooms?.find((x) => t >= x.desde && t < x.hasta);
	if (!z) return {escala: 1, ...CARA};
	const avance = (t - z.desde) / (z.hasta - z.desde);
	return {escala: z.escala * (1 + 0.02 * avance), cx: z.cx ?? CARA.cx, cy: z.cy ?? CARA.cy};
}

export const FPS = 30;
/** Cuadros que tarda en salir un bloque (sale de golpe, como en la referencia). */
export const SALIDA = 6;
/** Altura por defecto del centro de las frases (base 1920): arriba de la cabeza, abajo de la interfaz de TikTok. */
export const Y_FRASES = 330;

export const inicioBloque = (b: Bloque): number =>
	b.tipo === 'pila' ? b.renglones[0]!.d : b.tipo === 'lista' ? b.palabras[0]!.d : b.desde;

/** Errores legibles (vacío si todo bien): tiempos fuera del video, desordenados o bloques de texto encimados. */
export function validarCapa(p: PropsCapaFrases): string[] {
	const e: string[] = [];
	const textos: [number, number, string][] = [];
	p.bloques.forEach((b, i) => {
		const nombre = `bloque ${i + 1} (${b.tipo})`;
		if (b.tipo === 'pila' && !b.renglones.length) return e.push(`${nombre}: no tiene renglones`);
		if (b.tipo === 'lista' && !b.palabras.length) return e.push(`${nombre}: no tiene palabras`);
		const ini = inicioBloque(b);
		if (!(ini >= 0) || !(b.hasta > ini)) e.push(`${nombre}: termina antes de empezar`);
		if (b.hasta > p.duracion_s + 1e-6) e.push(`${nombre}: termina en ${b.hasta} s y el video dura ${p.duracion_s} s`);
		const ts = b.tipo === 'pila' ? b.renglones.map((r) => r.d) : b.tipo === 'lista' ? b.palabras.map((w) => w.d) : [];
		if (ts.some((t, k) => k > 0 && t < ts[k - 1]!)) e.push(`${nombre}: los tiempos van desordenados`);
		if (ts.some((t) => t >= b.hasta)) e.push(`${nombre}: un renglón entra después de que el bloque sale`);
		if (b.tipo === 'pila' || b.tipo === 'lista') textos.push([ini, b.hasta, nombre]);
	});
	(p.zooms ?? []).forEach((z, i) => {
		if (!(z.hasta > z.desde)) e.push(`zoom ${i + 1}: termina antes de empezar`);
		if (z.escala < 1 || z.escala > 1.6) e.push(`zoom ${i + 1}: escala ${z.escala} fuera de 1–1.6`);
		if (z.hasta > p.duracion_s + 1e-6) e.push(`zoom ${i + 1}: termina después del video`);
	});
	textos.sort((a, b) => a[0] - b[0]);
	for (let k = 1; k < textos.length; k++)
		if (textos[k]![0] < textos[k - 1]![1]) e.push(`${textos[k]![2]} se encima con ${textos[k - 1]![2]}`);
	return e;
}

export type EventoSonido = {cuadro: number; archivo: string; db: number};

/** Qué suena al entrar cada cosa (archivos de herramientas/sfx/sintesis.ts). */
export const SONIDO: Record<EstiloRenglon | 'lista' | 'flecha' | 'aviso' | 'producto', {archivo: string; db: number}> = {
	base: {archivo: 'burbuja-sube', db: -5},
	grande: {archivo: 'whoosh-pasa', db: 0},
	acento: {archivo: 'brillo-destello', db: -1},
	pildora: {archivo: 'pop-boca', db: 0},
	marca: {archivo: 'pop-resonante', db: 1},
	lista: {archivo: 'whoosh-pasa', db: 1},
	flecha: {archivo: 'whoosh-baja', db: -2},
	aviso: {archivo: 'toque-sordo', db: -3},
	producto: {archivo: 'brillo-campana', db: -4},
};

/** Un efecto por entrada; si dos caen a menos de 6 cuadros, se queda el primero para no amontonar. */
export function eventosSonido(bloques: Bloque[], baseDb = -14): EventoSonido[] {
	const ev: EventoSonido[] = [];
	const add = (t: number, s: {archivo: string; db: number}) => ev.push({cuadro: Math.round(t * FPS), archivo: s.archivo, db: baseDb + s.db});
	for (const b of bloques) {
		if (b.tipo === 'pila') b.renglones.forEach((r) => add(r.d, SONIDO[r.estilo ?? 'base']));
		else if (b.tipo === 'lista') b.palabras.forEach((w) => add(w.d, SONIDO.lista));
		else add(b.desde, SONIDO[b.tipo]);
	}
	ev.sort((a, b) => a.cuadro - b.cuadro);
	const quedan: EventoSonido[] = [];
	for (const x of ev) if (!quedan.length || x.cuadro - quedan[quedan.length - 1]!.cuadro >= 6) quedan.push(x);
	return quedan;
}
