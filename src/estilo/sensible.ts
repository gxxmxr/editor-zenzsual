/**
 * Voz callada y zonas desenfocadas de la toma base (edicion.silencios y edicion.desenfoques), por cuadro.
 * Puro: lo usan Reel.tsx y las pruebas. Redondea siempre hacia tapar de más, nunca de menos.
 */
import type {Edicion} from '../esquema/edicion';

const FPS = 30;
type Tramo = {desde: number; hasta: number};

/** ¿El cuadro `f` toca el tramo? */
export const tocaTramo = (f: number, t: Tramo): boolean => f >= Math.floor(t.desde * FPS + 1e-6) && f < Math.ceil(t.hasta * FPS - 1e-6);

/** ¿La voz va callada en el cuadro `f`? */
export const vozCallada = (f: number, silencios: readonly Tramo[] = []): boolean => silencios.some((s) => tocaTramo(f, s));

type Zona = NonNullable<Edicion['desenfoques']>[number];

/** La caja (centro, ancho y alto en px base) de una zona en el cuadro `f`, o null si no toca. */
export function cajaZona(f: number, z: Zona): {x: number; y: number; w: number; h: number} | null {
	if (!tocaTramo(f, z)) return null;
	const t = f / FPS;
	const k = z.claves.findIndex((c) => c.t > t);
	const b = k < 0 ? z.claves[z.claves.length - 1] : z.claves[k];
	const a = k <= 0 ? b : z.claves[k - 1];
	const p = a === b ? 0 : (t - a.t) / (b.t - a.t);
	const entre = (u: number, v: number): number => u + (v - u) * p;
	return {x: entre(a.x, b.x), y: entre(a.y, b.y), w: entre(a.w, b.w), h: entre(a.h, b.h)};
}
