import {readFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';
import {borrarBundle, enlazarPublicEnWindows} from '../../../herramientas/render.ts';
const RAIZ = resolve(import.meta.dirname, '../../..');
const props = JSON.parse(readFileSync(join(import.meta.dirname, process.argv[2] ?? 'broll.json'), 'utf8'));
const url = await bundle({entryPoint: join(RAIZ, 'src', 'index.ts'), rootDir: RAIZ, publicDir: join(tmpdir(), 'editor-sin-public'), enableCaching: true});
enlazarPublicEnWindows(url, join(RAIZ, 'public'));
try {
	for (const [nombre, p] of Object.entries(props)) {
		const comp = await selectComposition({serveUrl: url, id: 'BrollFrases', inputProps: p as Record<string, unknown>});
		await renderMedia({composition: comp, serveUrl: url, codec: 'h264', crf: 14, muted: true, inputProps: p as Record<string, unknown>, outputLocation: join(import.meta.dirname, `broll-${process.argv[3] ?? ''}${nombre}.mp4`)});
		console.log('listo', nombre, comp.durationInFrames);
	}
} finally {
	borrarBundle(url);
}
