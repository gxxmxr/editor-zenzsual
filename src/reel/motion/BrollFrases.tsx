import React from 'react';
import {AbsoluteFill, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont} from '@remotion/fonts';
import {ESCENAS_USO, EscenasUso, lugarUso, type EscenaUso} from './EscenasUso';

/**
 * B-roll animado para tapar un tramo con voz nueva (estilo Zenzsual). Por frase: un ícono que entra girando, la frase
 * palabra por palabra al ritmo de la voz (las palabras clave van resaltadas en una píldora que se pinta) y los productos
 * recortados que entran con un salto, flotan y reaccionan a cada frase. Fondo vivo: degradado que respira, destellos
 * de luz y burbujas que suben. 1080×1920; tiempos en segundos locales. Los efectos de sonido los mezcla quien monta.
 */

export type IconoBroll = 'corazon' | 'brillo' | 'sol' | 'luna' | 'flor' | 'casa' | 'maleta' | 'gota';
export type PalabraBroll = {t: string; d: number; clave?: boolean};
/** Escena explicativa de la frase: `dia` y `noche` ponen al frente el producto `foco` y muestran cuándo se toma (una
 *  cápsula sale del frasco hacia la taza o el vaso); `ciclo` dibuja el reloj del día con los dos productos. `chip` es
 *  el cuándo ("con el desayuno") y `etiquetas` son datos impresos en la etiqueta del producto, nunca promesas de salud. */
export type EscenaBroll = 'dia' | 'noche' | 'ciclo' | 'caja' | EscenaUso;
export type FraseBroll = {desde: number; icono: IconoBroll; palabras: PalabraBroll[]; escena?: EscenaBroll; foco?: number; chip?: string; etiquetas?: string[]; /** Escena `caja`: el manual ya asoma detrás de la caja. */ manual?: boolean; /** Fondo morado de noche en escenas de uso. */ oscuro?: boolean; /** Las palabras no se ven antes de este segundo (por ejemplo, mientras está el titular). */ textoDesde?: number};
export type PropsBroll = {duracion_s: number; productos: string[]; frases: FraseBroll[]; /** Tamaño extra por producto (cajas apaisadas). */ escalas?: number[]; /** Cuadros de ventaja de la entrada: los productos ya se ven en el primer cuadro. */ adelanto?: number};

const ROSA = '#D22161';
const FAMILIA = 'Broll Montserrat';
let cargada = false;
const cargar = () => {
	if (cargada) return;
	cargada = true;
	loadFont({family: FAMILIA, url: staticFile('biblioteca/fuentes/montserrat/Montserrat-ExtraBold.ttf'), weight: '800', display: 'block'});
};

const Icono: React.FC<{tipo: IconoBroll; f: number}> = ({tipo, f}) => {
	const p = {fill: ROSA};
	if (tipo === 'corazon') {
		const latido = 1 + 0.07 * Math.max(0, Math.sin(f / 5)) ** 6;
		return <path {...p} transform={`translate(100 100) scale(${latido}) translate(-100 -100)`} d="M100 172 C40 128 18 98 18 68 C18 42 38 24 62 24 C80 24 92 34 100 48 C108 34 120 24 138 24 C162 24 182 42 182 68 C182 98 160 128 100 172Z" />;
	}
	if (tipo === 'sol')
		return (
			<g {...p}>
				<circle cx={100} cy={100} r={38} />
				<g transform={`rotate(${f * 2} 100 100)`}>
					{Array.from({length: 10}, (_, i) => (
						<rect key={i} x={95} y={14} width={10} height={30} rx={5} transform={`rotate(${i * 36} 100 100)`} />
					))}
				</g>
			</g>
		);
	if (tipo === 'luna')
		return (
			<g {...p}>
				<path transform={`rotate(${Math.sin(f / 12) * 8} 100 100)`} d="M128 30 A72 72 0 1 0 170 140 A60 60 0 1 1 128 30Z" />
				{[0, 1, 2].map((i) => (
					<circle key={i} cx={[150, 170, 140][i]} cy={[56, 94, 120][i]} r={[7, 5, 4][i]} opacity={0.5 + 0.5 * Math.sin(f / 4 + i * 2)} />
				))}
			</g>
		);
	if (tipo === 'flor')
		return (
			<g {...p} transform={`rotate(${f * 1.2} 100 100)`}>
				{Array.from({length: 6}, (_, i) => (
					<ellipse key={i} cx={100} cy={58} rx={22} ry={38} opacity={0.85} transform={`rotate(${i * 60} 100 100)`} />
				))}
				<circle cx={100} cy={100} r={20} fill="#FFFFFF" />
			</g>
		);
	if (tipo === 'casa') return <path {...p} transform={`translate(0 ${Math.sin(f / 8) * 4})`} d="M100 22 L186 98 L172 112 L162 103 V172 Q162 180 154 180 H120 V130 H80 V180 H46 Q38 180 38 172 V103 L28 112 L14 98Z" />;
	if (tipo === 'maleta') return <path {...p} fillRule="evenodd" transform={`rotate(${Math.sin(f / 7) * 6} 100 100)`} d="M74 52 V36 Q74 22 88 22 H112 Q126 22 126 36 V52 H152 Q172 52 172 72 V152 Q172 172 152 172 H48 Q28 172 28 152 V72 Q28 52 48 52Z M88 52 H112 V36 H88Z M62 72 V152 H72 V72Z M128 72 V152 H138 V72Z" />;
	if (tipo === 'gota') return <path {...p} transform={`translate(10 ${4 + Math.sin(f / 7) * 5}) scale(0.9)`} d="M100 16 C136 70 166 100 166 134 A66 66 0 0 1 34 134 C34 100 64 70 100 16Z" />;
	const g = 1 + 0.12 * Math.sin(f / 4);
	return (
		<g {...p}>
			<path transform={`translate(100 100) scale(${g}) translate(-100 -100)`} d="M100 20 L114 86 L180 100 L114 114 L100 180 L86 114 L20 100 L86 86Z" />
			<path transform={`translate(160 58) scale(${2 - g}) translate(-160 -58)`} d="M160 30 L166 52 L188 58 L166 64 L160 86 L154 64 L132 58 L154 52Z" opacity={0.7} />
		</g>
	);
};

/** Fondo vivo: degradado que se mueve, rayo de luz que barre, burbujas que suben y destellos. */
const Fondo: React.FC<{f: number; acento: number}> = ({f, acento}) => {
	const t = f / 30;
	const a = 160 + Math.sin(t * 0.8) * 25;
	return (
		<>
			<AbsoluteFill style={{background: `linear-gradient(${a}deg, #FFF0F5 0%, #FFD2DF ${45 + Math.sin(t) * 8}%, #FF9FBC 100%)`}} />
			<AbsoluteFill style={{background: `radial-gradient(circle at ${50 + Math.sin(t * 0.9) * 25}% ${35 + Math.cos(t * 0.7) * 12}%, rgba(255,255,255,0.85), rgba(255,255,255,0) 45%)`}} />
			<AbsoluteFill style={{background: `radial-gradient(circle at ${60 + Math.cos(t * 0.6) * 25}% ${78 + Math.sin(t * 0.8) * 8}%, rgba(210,33,97,${0.22 + acento * 0.12}), rgba(210,33,97,0) 50%)`}} />
			<div style={{position: 'absolute', left: -600 + ((f * 22) % 2400), top: -400, width: 260, height: 2800, background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.35), rgba(255,255,255,0))', transform: 'rotate(22deg)'}} />
			{Array.from({length: 22}, (_, i) => {
				const x = random(`x${i}`) * 1080;
				const v = 40 + random(`v${i}`) * 90;
				const r = 10 + random(`r${i}`) * 38;
				const y = 2000 - ((random(`y${i}`) * 2100 + t * v) % 2200);
				return <div key={i} style={{position: 'absolute', left: x + Math.sin(t * 1.3 + i) * 24, top: y, width: r * 2, height: r * 2, borderRadius: r, background: i % 3 === 0 ? 'rgba(210,33,97,0.16)' : 'rgba(255,255,255,0.55)', border: '2px solid rgba(255,255,255,0.6)'}} />;
			})}
			{Array.from({length: 10}, (_, i) => {
				const brillo = Math.max(0, Math.sin(t * 2.4 + i * 1.7)) ** 4;
				return (
					<svg key={`s${i}`} width={46} height={46} viewBox="0 0 20 20" style={{position: 'absolute', left: random(`sx${i}`) * 1000, top: 200 + random(`sy${i}`) * 1500, opacity: brillo, transform: `scale(${0.5 + brillo})`}}>
						<path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8Z" fill="#FFFFFF" />
					</svg>
				);
			})}
		</>
	);
};

const Capsula: React.FC<{w?: number}> = ({w = 76}) => (
	<svg width={w} height={w * 0.42} viewBox="0 0 76 32">
		<rect x={1} y={1} width={74} height={30} rx={15} fill="#FFFFFF" stroke="#E7B6C8" strokeWidth={2} />
		<path d="M38 1 H60 A15 15 0 0 1 60 31 H38Z" fill={ROSA} />
		<rect x={8} y={6} width={22} height={5} rx={2.5} fill="#FFFFFF" opacity={0.8} />
	</svg>
);

/** Taza (día) o vaso de agua (noche), con vapor o burbujas que se mueven. */
const Recipiente: React.FC<{tipo: 'taza' | 'vaso'; f: number}> = ({tipo, f}) => (
	<svg width={200} height={200} viewBox="0 0 200 200">
		{tipo === 'taza' ? (
			<g>
				{[0, 1, 2].map((i) => (
					<path key={i} d={`M${70 + i * 28} 60 q 12 -14 0 -28 q -12 -14 0 -28`} fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" opacity={0.4 + 0.4 * Math.sin(f / 5 + i)} transform={`translate(0 ${Math.sin(f / 6 + i) * 4})`} />
				))}
				<path d="M40 80 H160 V130 A40 40 0 0 1 120 170 H80 A40 40 0 0 1 40 130Z" fill="#FFFFFF" stroke={ROSA} strokeWidth={6} />
				<path d="M160 95 H172 A20 20 0 0 1 172 135 H158" fill="none" stroke={ROSA} strokeWidth={8} />
				<rect x={52} y={92} width={96} height={14} rx={7} fill="#F5C9A8" />
			</g>
		) : (
			<g>
				<path d="M55 40 H145 L135 180 H65Z" fill="rgba(255,255,255,0.75)" stroke="#FFFFFF" strokeWidth={6} />
				<path d="M60 90 H140 L134 175 H66Z" fill="rgba(140,200,255,0.55)" />
				{[0, 1, 2, 3].map((i) => (
					<circle key={i} cx={80 + i * 13} cy={170 - ((f * 2 + i * 23) % 75)} r={4 + (i % 2) * 2} fill="#FFFFFF" opacity={0.8} />
				))}
			</g>
		)}
	</svg>
);

type Lugar = {x: number; esc: number; op: number; y: number};
const esUso = (fr?: FraseBroll) => ESCENAS_USO.includes(fr?.escena ?? '');
const lugar = (fr: FraseBroll | undefined, i: number, n = 2): Lugar => {
	if (fr && esUso(fr)) return lugarUso(fr, i, n);
	const lado = i === 0 ? -1 : 1;
	if (fr?.escena === 'dia' || fr?.escena === 'noche') return fr.foco === i ? {x: 400, esc: 1.12, op: 1, y: 0} : {x: 540 + lado * 760, esc: 0.7, op: 0, y: 120};
	if (fr?.escena === 'caja') return {x: 540, esc: 1.8, op: 1, y: -40};
	if (fr?.escena === 'ciclo') return {x: 540 + lado * 150, esc: 0.6, op: 1, y: 150};
	return {x: 540 + lado * 175, esc: 1, op: 1, y: 0};
};
const mezcla = (a: Lugar, b: Lugar, v: number): Lugar => ({x: a.x + (b.x - a.x) * v, esc: a.esc + (b.esc - a.esc) * v, op: a.op + (b.op - a.op) * v, y: a.y + (b.y - a.y) * v});

/** Parte explicativa: chip con el cuándo, etiquetas del frasco, cápsula que va al recipiente y reloj del día. */
const Explica: React.FC<{fr: FraseBroll; f: number; d0: number; fps: number; noche: number}> = ({fr, f, d0, fps, noche}) => {
	const e = f - d0;
	const ent = (retraso: number) => spring({frame: e - retraso, fps, config: {damping: 12, stiffness: 160, mass: 0.6}});
	const chip = fr.chip ? (
		<div style={{position: 'absolute', left: 0, right: 0, top: fr.escena === 'ciclo' ? 975 : 905, display: 'flex', justifyContent: 'center', opacity: Math.min(1, ent(4) * 1.4), transform: `translateY(${(1 - ent(4)) * 40}px) scale(${0.7 + 0.3 * ent(4)})`}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 14, background: '#FFFFFF', borderRadius: 999, padding: '10px 34px 12px 18px', boxShadow: '0 14px 34px rgba(120,10,50,0.25)', fontFamily: FAMILIA, fontWeight: 800, fontSize: 46, color: ROSA}}>
				<svg viewBox="0 0 200 200" width={62} height={62}>
					<Icono tipo={fr.escena === 'noche' ? 'luna' : fr.escena === 'ciclo' ? 'flor' : 'sol'} f={f} />
				</svg>
				{fr.chip}
			</div>
		</div>
	) : null;
	if (fr.escena === 'ciclo') {
		const cx = 540, cy = 1400, r = 330, giro = (e / fps) * 120 - 135, a = (giro * Math.PI) / 180;
		const dib = interpolate(e, [0, 18], [1, 0], {extrapolateRight: 'clamp'});
		const L = 2 * Math.PI * r;
		return (
			<>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					<circle cx={cx} cy={cy} r={r} fill="rgba(255,255,255,0.18)" stroke="#FFFFFF" strokeWidth={8} strokeDasharray={`${L * (1 - dib)} ${L}`} transform={`rotate(-135 ${cx} ${cy})`} />
					<circle cx={cx + r * Math.cos(a)} cy={cy + r * Math.sin(a)} r={18} fill={ROSA} stroke="#FFFFFF" strokeWidth={6} opacity={1 - dib} />
				</svg>
				{[
					{t: 'mañana', icono: 'sol' as const, ang: -155},
					{t: 'noche', icono: 'luna' as const, ang: -25},
				].map((m, j) => {
					const q = ent(8 + j * 6);
					const x = cx + r * Math.cos((m.ang * Math.PI) / 180), y = cy + r * Math.sin((m.ang * Math.PI) / 180);
					return (
						<div key={m.t} style={{position: 'absolute', left: x - 80, top: y - 80, width: 160, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${q})`}}>
							<div style={{width: 120, height: 120, borderRadius: '50%', background: '#FFFFFF', boxShadow: '0 12px 30px rgba(120,10,50,0.25)'}}>
								<svg viewBox="0 0 200 200" width={120} height={120} style={{padding: 22, boxSizing: 'border-box'}}>
									<Icono tipo={m.icono} f={f} />
								</svg>
							</div>
							<div style={{marginTop: 6, fontFamily: FAMILIA, fontWeight: 800, fontSize: 36, color: '#FFFFFF', textShadow: '0 2px 8px rgba(120,10,50,0.5)'}}>{m.t}</div>
						</div>
					);
				})}
				{chip}
			</>
		);
	}
	if (fr.escena !== 'dia' && fr.escena !== 'noche') return chip;
	// Cápsula: sale del frasco (arriba de la tapa) y cae en el recipiente con un arco.
	const v = interpolate(e, [8, 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const x0 = 400, y0 = 1020, x1 = 830, y1 = 1500;
	const cxp = x0 + (x1 - x0) * v, cyp = y0 + (y1 - y0) * v - Math.sin(v * Math.PI) * 260;
	const rec = ent(2);
	return (
		<>
			<div style={{position: 'absolute', left: 730, top: 1440, transform: `scale(${rec}) translateY(${(1 - rec) * 80}px)`}}>
				<Recipiente tipo={fr.escena === 'dia' ? 'taza' : 'vaso'} f={f} />
			</div>
			{v > 0 && v < 1 ? (
				<div style={{position: 'absolute', left: cxp - 38, top: cyp - 16, transform: `rotate(${v * 540}deg)`}}>
					<Capsula />
				</div>
			) : null}
			{v >= 1 ? <div style={{position: 'absolute', left: x1 - 60, top: y1 - 20, width: 120, height: 120, borderRadius: '50%', border: `6px solid rgba(255,255,255,${Math.max(0, 1 - (e - 26) / 10)})`, transform: `scale(${1 + (e - 26) / 8})`}} /> : null}
			{(fr.etiquetas ?? []).map((t, j) => {
				const q = ent(10 + j * 5);
				return (
					<div key={t} style={{position: 'absolute', left: 660, top: 1090 + j * 92, opacity: Math.min(1, q * 1.3), transform: `translateX(${(1 - q) * 300}px)`, display: 'flex', alignItems: 'center', gap: 12}}>
						<div style={{width: 16, height: 16, borderRadius: 8, background: noche > 0.5 ? '#FFFFFF' : ROSA}} />
						<div style={{background: 'rgba(255,255,255,0.92)', borderRadius: 18, padding: '6px 20px 8px', fontFamily: FAMILIA, fontWeight: 800, fontSize: 36, color: ROSA, whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(120,10,50,0.2)'}}>{t}</div>
					</div>
				);
			})}
			{chip}
		</>
	);
};

/** Manual que sube desde atrás de la caja; sus renglones se van palomeando con cada frase siguiente. */
const Manual: React.FC<{f: number; d0: number; pasos: number[]; fps: number}> = ({f, d0, pasos, fps}) => {
	const e = spring({frame: f - d0, fps, config: {damping: 12, stiffness: 110, mass: 0.8}});
	return (
		<div style={{position: 'absolute', left: 355, top: 985 + (1 - e) * 420, width: 370, height: 480, borderRadius: 20, background: '#FFFFFF', boxShadow: '0 20px 50px rgba(120,10,50,0.3)', transform: `rotate(${(1 - e) * 12 - 3 + Math.sin(f / 18) * 1.5}deg)`, padding: '26px 34px', boxSizing: 'border-box', fontFamily: FAMILIA, fontWeight: 800, color: ROSA}}>
			<div style={{fontSize: 50, textAlign: 'center', marginBottom: 20}}>manual</div>
			{pasos.map((d, i) => {
				const c = spring({frame: f - d, fps, config: {damping: 9, stiffness: 200, mass: 0.5}});
				return (
					<div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 18}}>
						<svg width={46} height={46} viewBox="0 0 46 46">
							<circle cx={23} cy={23} r={20} fill={c > 0.5 ? ROSA : '#FFFFFF'} stroke={ROSA} strokeWidth={4} />
							<path d="M13 24 L20 31 L33 16" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" style={{transform: `scale(${c})`, transformOrigin: '23px 23px'}} />
						</svg>
						<div style={{flex: 1, height: 16, borderRadius: 8, background: '#FFD2DF', overflow: 'hidden'}}>
							<div style={{width: `${c * 100}%`, height: '100%', background: '#FF9FBC'}} />
						</div>
					</div>
				);
			})}
		</div>
	);
};

/** Escena `caja`: las etiquetas (ingredientes que ella nombra) saltan de la caja y se quedan flotando. */
const DeLaCaja: React.FC<{frases: FraseBroll[]; f: number; fps: number}> = ({frases, f, fps}) => {
	const lugares = [[300, 975], [780, 990], [300, 1070], [780, 1085], [540, 1170]];
	const items = frases.flatMap((x) => (x.escena === 'caja' ? (x.etiquetas ?? []).map((t, j) => ({t, d: Math.round(x.desde * fps) + j * 18})) : []));
	return (
		<>
			{items.slice(0, lugares.length).map((it, i) => {
				const e = spring({frame: f - it.d, fps, config: {damping: 11, stiffness: 130, mass: 0.7}});
				const x = 540 + (lugares[i][0] - 540) * e;
				const y = 1480 + (lugares[i][1] - 1480) * e + Math.sin(f / 14 + i * 1.4) * 7 * e;
				return (
					<div key={it.t} style={{position: 'absolute', left: x, top: y, opacity: Math.min(1, e * 2), transform: `translate(-50%, -50%) scale(${0.3 + 0.7 * e})`, background: '#FFFFFF', color: ROSA, borderRadius: 999, padding: '10px 30px 13px', whiteSpace: 'nowrap', fontFamily: FAMILIA, fontWeight: 800, fontSize: 42, boxShadow: '0 12px 30px rgba(120,10,50,0.25)'}}>
						{it.t}
					</div>
				);
			})}
		</>
	);
};

export const BrollFrases: React.FC<PropsBroll> = ({productos, frases, duracion_s, escalas, adelanto = 0}) => {
	cargar();
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = f / fps;
	const k = Math.max(0, frases.findLastIndex((x) => x.desde <= t + 1e-6));
	const frase = frases[k];
	const desdeFrase = Math.round(frase.desde * fps);
	const pop = spring({frame: f - desdeFrase + (k === 0 ? adelanto : 0), fps, config: {damping: 10, stiffness: 170, mass: 0.7}});
	const golpe = k === 0 ? 0 : Math.exp(-(f - desdeFrase) / 6) * Math.sin((f - desdeFrase) / 2.2);
	const salida = interpolate(f, [duracion_s * fps - 7, duracion_s * fps], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const cambio = spring({frame: f - desdeFrase, fps, config: {damping: 15, stiffness: 120, mass: 0.8}});
	const esNoche = (x?: FraseBroll) => (x?.escena === 'noche' || x?.oscuro ? 1 : 0);
	const noche = esNoche(frases[k - 1]) + (esNoche(frase) - esNoche(frases[k - 1])) * (k === 0 && frase.oscuro ? 1 : cambio);
	return (
		<AbsoluteFill style={{overflow: 'hidden', transform: `scale(${1 + salida * 0.12})`, filter: `blur(${salida * 6}px)`}}>
			<Fondo f={f} acento={k % 2} />
			<AbsoluteFill style={{opacity: noche * 0.78, background: 'linear-gradient(180deg, #2B0A2A 0%, #5A1745 55%, #9A2C66 100%)'}} />
			<div style={{position: 'absolute', left: 540 - 140, top: 200, width: 280, height: 280}}>
				<div style={{position: 'absolute', inset: -30 - 40 * ((f - desdeFrase) % 45) / 45, borderRadius: '50%', border: `6px solid rgba(210,33,97,${0.35 * (1 - ((f - desdeFrase) % 45) / 45)})`}} />
				<div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: '#FFFFFF', boxShadow: '0 24px 60px rgba(210,33,97,0.3)', transform: `scale(${0.4 + 0.6 * pop}) rotate(${(1 - pop) * -180}deg)`}}>
					<svg viewBox="0 0 200 200" width={280} height={280} style={{padding: 46, boxSizing: 'border-box'}}>
						<Icono tipo={frase.icono} f={f} />
					</svg>
				</div>
			</div>
			<div style={{position: 'absolute', left: 60, right: 60, top: 540, height: 360, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignContent: 'center', gap: '14px 20px', fontFamily: FAMILIA, fontWeight: 800, fontSize: 80, lineHeight: 1.1, textAlign: 'center'}}>
				{frase.palabras.map((w, i) => {
					const a = Math.round(Math.max(w.d, frase.textoDesde ?? 0) * fps);
					const s = spring({frame: f - a + 2, fps, config: {damping: 9, stiffness: 220, mass: 0.6}});
					const pinta = interpolate(f, [a, a + 7], [0, 100], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
					const late = w.clave ? 1 + 0.04 * Math.sin((f - a) / 4) * (f > a + 8 ? 1 : 0) : 1;
					return (
						<span
							key={`${k}-${i}`}
							style={{
								display: 'inline-block',
								opacity: Math.min(1, s * 1.5),
								transform: `translateY(${(1 - s) * 60}px) scale(${(0.3 + 0.7 * s) * late}) rotate(${(1 - s) * (i % 2 ? 8 : -8)}deg)`,
								color: w.clave || noche > 0.5 ? '#FFFFFF' : ROSA,
								padding: w.clave ? '4px 22px 10px' : 0,
								borderRadius: 22,
								background: w.clave ? `linear-gradient(90deg, ${ROSA} ${pinta}%, rgba(210,33,97,0) ${pinta}%)` : 'none',
								textShadow: w.clave ? '0 4px 14px rgba(120,10,50,0.35)' : noche > 0.5 ? '0 4px 14px rgba(40,0,30,0.6)' : '0 3px 0 #FFFFFF',
								fontSize: w.clave ? 92 : 80,
							}}
						>
							{w.t}
						</span>
					);
				})}
			</div>
			{frase.manual ? <Manual f={f} fps={fps} d0={Math.round((frases.find((x) => x.manual)?.desde ?? 0) * fps)} pasos={frases.filter((x) => x.manual).slice(1).flatMap((x) => x.palabras.filter((w) => w.clave).map((w) => Math.round(w.d * fps))).slice(0, 3)} /> : null}
			{frase.escena && !esUso(frase) ? <Explica fr={frase} f={f} d0={desdeFrase} fps={fps} noche={noche} /> : null}
			{esUso(frase) ? <EscenasUso fr={frase} f={f} d0={desdeFrase} fps={fps} capa="atras" escDia={noche < 0.5} /> : null}
			{productos.map((src, i) => {
				const lado = i === 0 ? -1 : 1;
				const e = spring({frame: f - i * 5 + adelanto, fps, config: {damping: 11, stiffness: 120, mass: 0.9}});
				const L = mezcla(lugar(frases[k - 1] ?? frase, i, productos.length), lugar(frase, i, productos.length), k === 0 ? 1 : cambio);
				const x = L.x + (1 - e) * lado * 700;
				const flota = Math.sin(t * 2.3 + i * 1.6) * 16;
				const giro = lado * (6 + Math.sin(t * 1.6 + i) * 3) + (1 - e) * lado * 40 + golpe * lado * 10;
				const esc = L.esc * (escalas?.[i] ?? 1) * (1 + golpe * 0.08 + 0.05 * pop * (k > 0 ? Math.exp(-(f - desdeFrase) / 10) : 0));
				return (
					<React.Fragment key={src}>
						<div style={{position: 'absolute', left: x - 150, top: 1680 + L.y, width: 300, height: 50, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(120,20,60,0.35), rgba(120,20,60,0) 70%)', transform: `scale(${(1 - flota / 120) * L.esc})`, opacity: e * L.op}} />
						<div style={{position: 'absolute', left: x - 175, top: 1000 + flota + L.y, width: 350, height: 680, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', transform: `rotate(${giro}deg) scale(${esc})`, transformOrigin: '50% 100%', opacity: L.op}}>
							<Img src={staticFile(src)} style={{maxWidth: 350, maxHeight: 640, filter: 'drop-shadow(0 30px 40px rgba(120,20,60,0.3))'}} />
							<div style={{position: 'absolute', inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${-40 + ((f * 3 + i * 40) % 220)}%, rgba(255,255,255,0.45) ${-25 + ((f * 3 + i * 40) % 220)}%, rgba(255,255,255,0) ${-10 + ((f * 3 + i * 40) % 220)}%)`, WebkitMaskImage: `url("${staticFile(src)}")`, maskImage: `url("${staticFile(src)}")`, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskPosition: 'bottom center', maskPosition: 'bottom center'}} />
						</div>
					</React.Fragment>
				);
			})}
			{esUso(frase) ? <EscenasUso fr={frase} f={f} d0={desdeFrase} fps={fps} capa="frente" escDia={noche < 0.5} /> : null}
			{frase.escena === 'caja' ? <DeLaCaja frases={frases.slice(0, k + 1)} f={f} fps={fps} /> : null}
		</AbsoluteFill>
	);
};
