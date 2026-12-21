/**
 * partes-remotion.ts: deja Remotion abierto y dibuja pedazos sueltos, uno tras otro, para armar-rapido.py.
 * Recibe por la entrada estándar un trabajo JSON por renglón y contesta un renglón JSON por trabajo:
 *   {"op":"validar","props":{…CapaFrases}}                              → {"errores":[…],"sonidos":[{cuadro,archivo,db}]}
 *   {"op":"dibujar","id":"CapaFrases|BrollFrases","props":{…},"salida":"C:/…/x.mp4","escala":1,"crf":12,"rango":[a,b]} → {"ok":true,"cuadros":n}
 * El bundle y Chrome se abren una sola vez. Los pedazos salen sin audio.
 */
import {join, resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {createInterface} from 'node:readline';
import {eventosSonido, validarCapa, type PropsCapaFrases} from '../src/estilo/capa-frases.ts';

const RAIZ = resolve(import.meta.dirname, '..');
type Trabajo = {op: 'validar' | 'dibujar' | 'abrir'; id: string; props: Record<string, unknown>; salida: string; escala?: number; crf?: number; rango?: [number, number]};

const abrir = async () => {
	const {bundle} = await import('@remotion/bundler');
	const motor = await import('@remotion/renderer');
	const {borrarBundle, enlazarPublicEnWindows} = await import('./render.ts');
	const url = await bundle({entryPoint: join(RAIZ, 'src', 'index.ts'), rootDir: RAIZ, publicDir: join(tmpdir(), 'editor-sin-public'), enableCaching: true});
	enlazarPublicEnWindows(url, join(RAIZ, 'public'));
	const chrome = await motor.openBrowser('chrome', {logLevel: 'error', chromiumOptions: {gl: (process.env.EDITOR_GL || null) as 'angle' | null}});
	return {motor, url, chrome, cerrar: async () => { await chrome.close({silent: true}); borrarBundle(url); }};
};
let taller: ReturnType<typeof abrir> | null = null;
const contesta = (o: unknown) => process.stdout.write(`@@${JSON.stringify(o)}\n`);

try {
	for await (const renglon of createInterface({input: process.stdin})) {
		if (!renglon.trim()) continue;
		try {
			const j = JSON.parse(renglon) as Trabajo;
			if (j.op === 'validar') {
				const p = j.props as unknown as PropsCapaFrases;
				const errores = validarCapa(p);
				contesta({errores, sonidos: eventosSonido(p.bloques, p.sfx_db)});
				continue;
			}
			taller ??= abrir();
			const {motor, url, chrome} = await taller;
			if (j.op === 'abrir') { contesta({ok: true}); continue; }
			const comun = {serveUrl: url, inputProps: j.props, puppeteerInstance: chrome, logLevel: 'error' as const, chromiumOptions: {gl: (process.env.EDITOR_GL || null) as 'angle' | null}, timeoutInMilliseconds: 120000};
			const composition = await motor.selectComposition({...comun, id: j.id});
			await motor.renderMedia({...comun, composition, codec: 'h264', crf: j.crf ?? 12, jpegQuality: 95, muted: true, colorSpace: 'bt709', scale: j.escala ?? 1, frameRange: j.rango ?? null, concurrency: Number(process.env.EDITOR_PARALELO ?? 6), outputLocation: j.salida});
			contesta({ok: true, cuadros: j.rango ? j.rango[1] - j.rango[0] + 1 : composition.durationInFrames});
		} catch (e) {
			contesta({error: e instanceof Error ? e.message : String(e)});
		}
	}
} finally {
	if (taller) await (await taller).cerrar();
}
