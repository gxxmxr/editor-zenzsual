/**
 * capa-frases.ts: pone frases clave animadas (con sus efectos de sonido) encima de un video ya editado.
 *
 *   npx tsx herramientas/capa-frases.ts <frases.json> <salida.mp4>
 *
 * frases.json lleva las props de la composición CapaFrases (src/estilo/capa-frases.ts): `video` y `sfx` son rutas
 * dentro de public/ (p/<slug>/…). Nunca pisa una salida que ya existe.
 * Códigos: 0 bien · 1 fallo interno · 2 entrada inválida.
 */
import {existsSync, readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {validarCapa, type PropsCapaFrases} from '../src/estilo/capa-frases.ts';

const RAIZ = resolve(import.meta.dirname, '..');

async function main() {
	const [entrada, salida] = process.argv.slice(2);
	if (!entrada || !salida) {
		console.error('Uso: npx tsx herramientas/capa-frases.ts <frases.json> <salida.mp4>');
		process.exit(2);
	}
	if (existsSync(salida)) {
		console.error(`Ya existe ${salida}; usa otro nombre.`);
		process.exit(2);
	}
	const props = JSON.parse(readFileSync(entrada, 'utf8')) as PropsCapaFrases;
	const errores = validarCapa(props);
	for (const r of [props.video, ...(props.sfx ? [props.sfx] : [])])
		if (!existsSync(join(RAIZ, 'public', r))) errores.push(`no existe public/${r}`);
	if (errores.length) {
		console.error(`frases.json tiene ${errores.length} problema(s):\n- ${errores.join('\n- ')}`);
		process.exit(2);
	}
	const {bundle} = await import('@remotion/bundler');
	const {renderMedia, selectComposition} = await import('@remotion/renderer');
	const {borrarBundle, enlazarPublicEnWindows} = await import('./render.ts');
	const url = await bundle({entryPoint: join(RAIZ, 'src', 'index.ts'), rootDir: RAIZ, publicDir: join(tmpdir(), 'editor-sin-public'), enableCaching: true});
	enlazarPublicEnWindows(url, join(RAIZ, 'public'));
	try {
		const comp = await selectComposition({serveUrl: url, id: 'CapaFrases', inputProps: props});
		await renderMedia({composition: comp, serveUrl: url, codec: 'h264', crf: 16, audioBitrate: '256k', inputProps: props, outputLocation: salida});
		console.log(`Listo: ${salida} · ${(comp.durationInFrames / 30).toFixed(2)} s · ${props.bloques.length} bloques`);
	} finally {
		borrarBundle(url);
	}
}

main().catch((e) => {
	console.error(`No se pudo renderizar la capa de frases: ${e instanceof Error ? e.message : e}`);
	process.exit(1);
});
