import {describe, expect, it} from 'vitest';
import {eventosSonido, validarCapa, type PropsCapaFrases} from '../../src/estilo/capa-frases';

const base = (bloques: PropsCapaFrases['bloques']): PropsCapaFrases => ({video: 'p/x/v.mp4', duracion_s: 10, bloques});

describe('validarCapa', () => {
	it('acepta una pila, una lista, una flecha y un aviso bien puestos', () => {
		expect(
			validarCapa(
				base([
					{tipo: 'pila', hasta: 3, renglones: [{t: 'este kit', d: 1}, {t: 'te va a salvar', d: 2, estilo: 'pildora'}]},
					{tipo: 'lista', hasta: 6, palabras: [{t: 'Roces', d: 3.5}, {t: 'Humedad', d: 4.5}]},
					{tipo: 'flecha', desde: 4, hasta: 5, x: 500, y: 900},
					{tipo: 'aviso', desde: 8, hasta: 10, texto: 'solo informativo'},
				]),
			),
		).toEqual([]);
	});
	it('avisa bloques de texto encimados, desordenados o más largos que el video', () => {
		const e = validarCapa(
			base([
				{tipo: 'pila', hasta: 4, renglones: [{t: 'a', d: 2}, {t: 'b', d: 1}]},
				{tipo: 'lista', hasta: 12, palabras: [{t: 'c', d: 3}]},
			]),
		);
		expect(e.join('\n')).toMatch(/desordenados/);
		expect(e.join('\n')).toMatch(/se encima/);
		expect(e.join('\n')).toMatch(/dura 10/);
	});
});

describe('eventosSonido', () => {
	it('pone un efecto por entrada según el estilo y quita los que caen a menos de 6 cuadros', () => {
		const ev = eventosSonido(
			[
				{tipo: 'pila', hasta: 3, renglones: [{t: 'a', d: 1}, {t: 'b', d: 1.1, estilo: 'acento'}, {t: 'c', d: 2, estilo: 'marca'}]},
				{tipo: 'flecha', desde: 2.5, hasta: 3, x: 0, y: 0},
			],
			-14,
		);
		expect(ev.map((e) => [e.cuadro, e.archivo])).toEqual([
			[30, 'burbuja-sube'],
			[60, 'pop-resonante'],
			[75, 'whoosh-baja'],
		]);
		expect(ev[1]!.db).toBe(-13);
	});
});

describe('zoomEn', () => {
	it('salta a la escala del zoom activo, centrado en la cara, y se acerca 2 % al final', async () => {
		const {zoomEn} = await import('../../src/estilo/capa-frases');
		const zs = [{desde: 1, hasta: 3, escala: 1.2}];
		expect(zoomEn(zs, 0.5).escala).toBe(1);
		expect(zoomEn(zs, 1).escala).toBeCloseTo(1.2);
		expect(zoomEn(zs, 2.999).escala).toBeCloseTo(1.224, 2);
		expect(zoomEn(zs, 2).cy).toBe(620);
	});
	it('validarCapa rechaza escalas fuera de 1–1.6', () => {
		expect(validarCapa({...base([]), zooms: [{desde: 1, hasta: 2, escala: 2}]}).join()).toMatch(/fuera de 1–1.6/);
	});
});
