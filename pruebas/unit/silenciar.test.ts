import {mkdtempSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
import {aplicarDesenfoques, aplicarSilencios, planSilencios, quitarSubtitulosDelGancho} from '../../herramientas/lib/silenciar';
import {EdicionValidada, edicionVacia, type Edicion} from '../../src/esquema/edicion';
import {cajaZona, vozCallada} from '../../src/estilo/sensible';

const PALABRAS = ['Hola,', 'esto', 'es', 'Vibración', 'pura.', 'La', 'vibración', 'sigue'].map((t, i) => ({i, t, d: i * 0.5, h: i * 0.5 + 0.4}));
const edicion = (extra: Partial<Edicion> = {}): Edicion => ({
	...structuredClone(edicionVacia),
	duracion_s: 4,
	subtitulos: PALABRAS.map((p) => ({id: `s${p.i}`, desde: p.d, hasta: p.h, palabras: [p]})),
	...extra,
});

describe('silenciar palabras', () => {
	it('calla todas las veces, sin importar mayúsculas, acentos ni puntuación', () => {
		const r = planSilencios(PALABRAS, ['vibracion'], 4);
		expect(r.silencios).toEqual([{desde: 1.4, hasta: 2}, {desde: 2.9, hasta: 3.5}]);
		expect([...r.indices]).toEqual([3, 6]);
	});

	it('frases, aire a la medida y tramos encimados en uno', () => {
		expect(planSilencios(PALABRAS, [{texto: 'vibración pura', antes_s: 0.3, despues_s: 0}], 4).silencios).toEqual([{desde: 1.2, hasta: 2.4}]);
		expect(planSilencios(PALABRAS, ['esto', 'es'], 4).silencios).toEqual([{desde: 0.4, hasta: 1.5}]);
	});

	it('quita la palabra del subtítulo y deja válida la edición', () => {
		const e = aplicarSilencios(edicion(), PALABRAS, ['vibración']);
		expect(e.subtitulos.map((s) => s.palabras[0].t)).not.toContain('Vibración');
		expect(e.subtitulos).toHaveLength(6);
		expect(EdicionValidada.safeParse(e).success).toBe(true);
	});

	it('se detiene si no aparece o si está escrita en pantalla', () => {
		expect(() => aplicarSilencios(edicion(), PALABRAS, ['desvivir'])).toThrow(/no aparece/);
		const titular = {texto: 'La VIBRACIÓN\nque buscas', desde: 0, hasta: 2, tapaCabeza: true};
		expect(() => aplicarSilencios(edicion({titular}), PALABRAS, ['vibración'])).toThrow(/escrita en el titular/);
	});

	it('la voz se calla en cuadros completos: de más, nunca de menos', () => {
		const s = [{desde: 1.01, hasta: 1.05}];
		expect([29, 30, 31, 32].map((f) => vozCallada(f, s))).toEqual([false, true, true, false]);
	});
});

describe('gancho de dos letras y subtítulos', () => {
	const titular = {texto: 'a\nb', desde: 0, hasta: 1.2, tapaCabeza: true};
	it('quita los subtítulos de ese tramo y recorta el que lo cruza', () => {
		const e = quitarSubtitulosDelGancho(edicion({titular, estilos: {titular: {dos_letras: {}}}}));
		expect(e.subtitulos[0]).toMatchObject({id: 's2', desde: 1.2, hasta: 1.4});
	});
	it('con el titular de siempre no toca nada', () => {
		expect(quitarSubtitulosDelGancho(edicion({titular})).subtitulos).toHaveLength(8);
	});
});

describe('desenfocar zonas', () => {
	const claves = [{t: 1, x: 100, y: 200, w: 50, h: 60}, {t: 2, x: 200, y: 400, w: 50, h: 60}];
	it('sigue la línea recta entre claves y no sale de su tramo', () => {
		const z = aplicarDesenfoques(edicion(), [{claves}], '.').desenfoques![0];
		expect(cajaZona(45, z)).toEqual({x: 150, y: 300, w: 50, h: 60});
		expect(cajaZona(29, z)).toBeNull();
		expect(cajaZona(60, z)).toMatchObject({x: 200});
		expect(cajaZona(61, z)).toBeNull();
	});
	it('una sola clave tapa todo el video', () => {
		expect(aplicarDesenfoques(edicion(), [{claves: [claves[0]]}], '.').desenfoques![0]).toMatchObject({desde: 0, hasta: 4});
	});
	it('lee las claves de un archivo del proyecto y no sale de su carpeta', () => {
		const dir = mkdtempSync(join(tmpdir(), 'desenfoque-'));
		writeFileSync(join(dir, 'z.json'), JSON.stringify({claves}));
		expect(aplicarDesenfoques(edicion(), [{archivo: 'z.json'}], dir).desenfoques![0].claves).toEqual(claves);
		expect(() => aplicarDesenfoques(edicion(), [{archivo: '../z.json'}], dir)).toThrow(/fuera de la carpeta/);
	});
	it('claves en desorden no pasan el contrato', () => {
		const e = aplicarDesenfoques(edicion(), [{claves: [claves[1], claves[0]], desde: 1, hasta: 2}], '.');
		expect(EdicionValidada.safeParse(e).success).toBe(false);
	});
});
