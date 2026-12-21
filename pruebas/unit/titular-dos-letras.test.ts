import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
import {geometriaTitular} from '../../herramientas/layout';
import {fueraDeZona} from '../../src/estilo/zona-segura';
import {resolverEstiloTitular} from '../../src/estilo/capas';
import {CUADROS_ENTRADA, CUADROS_PORTADA, disponerDosLetras, DOS_LETRAS_POR_DEFECTO, escalaTitular, LETRAS_TITULAR, renglonesDosLetras, resolverDosLetras} from '../../src/estilo/titular-dos-letras';
import {textoVisible} from '../../src/estilo/fuentes';

const RAIZ = join(import.meta.dirname, '..', '..');
const HAY = Object.values(LETRAS_TITULAR).every((l) => existsSync(join(RAIZ, l.ruta)));
const medir = (t: string, tam: number) => t.length * tam * 0.4;

describe('titular de dos letras', () => {
	it('3 cuadros de portada, luego crece con rebote de 8.5 % y queda fijo', () => {
		for (let f = 0; f < CUADROS_PORTADA; f++) expect(escalaTitular(f)).toBe(1);
		expect(escalaTitular(CUADROS_PORTADA)).toBe(0);
		const crece = Array.from({length: CUADROS_ENTRADA}, (_, k) => escalaTitular(CUADROS_PORTADA + k));
		expect(Math.max(...crece)).toBeCloseTo(1.085, 3);
		expect(Math.abs(crece[CUADROS_ENTRADA - 1] - 1)).toBeLessThan(0.02);
		expect(escalaTitular(CUADROS_PORTADA + CUADROS_ENTRADA)).toBe(1);
	});

	it('renglones: en mayúsculas, parte solo lo que viene en uno', () => {
		expect(renglonesDosLetras('¿sabías que\nesto es normal?')).toEqual(['¿SABÍAS QUE', 'ESTO ES NORMAL?']);
		expect(renglonesDosLetras('no te bañes así')).toEqual(['NO TE', 'BAÑES ASÍ']);
		expect(renglonesDosLetras('cuidado')).toEqual(['', 'CUIDADO']);
	});

	it('el bloque queda centrado en su lugar y se achica si no cabe', () => {
		const d = disponerDosLetras('hola\nmundo', DOS_LETRAS_POR_DEFECTO, {x: 540, y: 1153}, medir, medir);
		expect((d.total.y0 + d.total.y1) / 2).toBeCloseTo(1153, 6);
		expect(d.k).toBe(1);
		expect(d.caja.y1 - d.caja.y0).toBe(127);
		const largo = disponerDosLetras('hola\n' + 'larguísimo '.repeat(6), DOS_LETRAS_POR_DEFECTO, {x: 540, y: 1153}, medir, medir);
		expect(largo.k).toBeLessThan(1);
		expect(largo.total.x1 - largo.total.x0).toBeCloseTo(810, 6);
	});

	it('los colores del estilo entran y lo raro se ignora', () => {
		expect(resolverDosLetras({color_caja: '#ffb8c9', color_2: 'rosa', alto_1: -4, otro: 1})).toEqual(DOS_LETRAS_POR_DEFECTO);
		expect(resolverEstiloTitular({}).dos_letras).toBeUndefined();
	});

	it.runIf(HAY)('con las fuentes reales cabe en la zona segura', () => {
		const e = resolverEstiloTitular({x: 540, y: 1153, dos_letras: {}});
		const g = geometriaTitular({texto: '¿te pasa seguido?\nno es normal'}, e);
		expect(g.lineas).toEqual(['¿TE PASA SEGUIDO?', 'NO ES NORMAL']);
		expect(fueraDeZona(g.caja, 'amplia')).toEqual([]);
	});

	it('subtítulos en minúsculas solo si el estilo lo pide', () => {
		expect(textoVisible('Ángela,', {mayusculas: false, minusculas: true, quitar_puntuacion: true})).toBe('ángela');
		expect(textoVisible('Ángela,', {mayusculas: false, quitar_puntuacion: false})).toBe('Ángela,');
	});
});
