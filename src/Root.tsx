// Copyright (c) 2026 Enrique Rocha (@soyenriquerocha)
// SPDX-License-Identifier: MIT
// id: er-2f298797
import {Composition} from 'remotion';
import {Reel} from './reel/Reel';
import {BrollFrases, type PropsBroll} from './reel/motion/BrollFrases';
import {CapaFrases} from './reel/motion/CapaFrases';
import type {PropsCapaFrases} from './estilo/capa-frases';
import {EdicionBase, edicionVacia, type Edicion} from './esquema/edicion';

/**
 * Una sola composición. La duración sale de la EDL (`duracion_s`) vía calculateMetadata,
 * así cada render dura lo que diga edicion-vN.json y no lo que diga este archivo.
 * Ojo: Remotion NO valida las props contra el schema al renderizar; eso lo hace herramientas/validar.ts.
 */
export const RemotionRoot: React.FC = () => (
	<>
	<Composition
		id="Reel"
		component={Reel}
		schema={EdicionBase}
		fps={30}
		width={1440}
		height={2560}
		durationInFrames={90}
		defaultProps={edicionVacia}
		calculateMetadata={({props}: {props: Edicion}) => ({
			durationInFrames: Math.max(1, Math.round(props.duracion_s * 30)),
		})}
	/>
	{/* B-roll animado por frase (src/reel/motion/BrollFrases.tsx). */}
	<Composition
		id="BrollFrases"
		component={BrollFrases}
		fps={30}
		width={1080}
		height={1920}
		durationInFrames={90}
		defaultProps={{duracion_s: 3, productos: [], frases: [{desde: 0, icono: 'corazon', palabras: [{t: 'bienestar', d: 0.2}]}]} as PropsBroll}
		calculateMetadata={({props}: {props: PropsBroll}) => ({durationInFrames: Math.max(1, Math.round(props.duracion_s * 30))})}
	/>
	{/* Frases clave animadas sobre un video ya editado (src/reel/motion/CapaFrases.tsx). */}
	<Composition
		id="CapaFrases"
		component={CapaFrases}
		fps={30}
		width={1080}
		height={1920}
		durationInFrames={90}
		defaultProps={{video: '', duracion_s: 3, bloques: []} as PropsCapaFrases}
		calculateMetadata={({props}: {props: PropsCapaFrases}) => ({durationInFrames: Math.max(1, Math.round(props.duracion_s * 30))})}
	/>
	</>
);
