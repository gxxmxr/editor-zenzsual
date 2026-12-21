import {existsSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
import {borrarBundle, enlazarPublicEnWindows} from '../../herramientas/render';

describe('bundle con accesos a tus carpetas', () => {
	it('enlaza public/ y, al limpiar, lo que hay del otro lado queda intacto', () => {
		const dir = mkdtempSync(join(tmpdir(), 'editor-render-'));
		const proyectos = join(dir, 'proyectos');
		mkdirSync(join(proyectos, 'reel'), {recursive: true});
		writeFileSync(join(proyectos, 'reel', 'base.mp4'), 'mi video');
		const publico = join(dir, 'public');
		mkdirSync(publico);
		symlinkSync(proyectos, join(publico, 'p'), 'junction');

		const bundle = mkdtempSync(join(tmpdir(), 'remotion-webpack-bundle-'));
		enlazarPublicEnWindows(bundle, publico);
		expect(readFileSync(join(bundle, 'public', 'p', 'reel', 'base.mp4'), 'utf8')).toBe('mi video');
		borrarBundle(bundle);
		expect(existsSync(bundle)).toBe(false);
		expect(readFileSync(join(proyectos, 'reel', 'base.mp4'), 'utf8')).toBe('mi video');
	});
});
