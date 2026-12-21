import React from 'react';
import {AbsoluteFill, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Audio, Video} from '@remotion/media';
import {loadFont} from '@remotion/fonts';
import {eventosSonido, FPS, SALIDA, Y_FRASES, zoomEn, type Bloque, type BloqueAviso, type BloqueFlecha, type BloqueLista, type BloquePila, type BloqueProducto, type EstiloRenglon, type PropsCapaFrases} from '../../estilo/capa-frases';

/**
 * Frases clave animadas encima de un video ya editado (ver src/estilo/capa-frases.ts). Pila: renglones que se acumulan
 * subiendo con desenfoque; lista: una palabra grande que reemplaza a la anterior; flecha dibujada a mano; aviso final
 * sobre la toma desenfocada. Cada entrada lleva su efecto de sonido. 1080×1920, base de coordenadas 1080×1920.
 */

const ROSA = '#D22161';
const ROSA_VIVO = '#ED0E5E';
const F = {palo: 'CF Montserrat', mano: 'CF Caveat', fina: 'CF Inter'};
let cargadas = false;
const cargar = () => {
	if (cargadas) return;
	cargadas = true;
	loadFont({family: F.palo, url: staticFile('biblioteca/fuentes/montserrat/Montserrat-ExtraBold.ttf'), weight: '800', display: 'block'});
	loadFont({family: F.mano, url: staticFile('biblioteca/fuentes/caveat/Caveat-Bold.ttf'), weight: '700', display: 'block'});
	loadFont({family: F.fina, url: staticFile('biblioteca/fuentes/inter/Inter-SemiBold.ttf'), weight: '600', display: 'block'});
};

const SOMBRA = '0 3px 14px rgba(60,0,25,0.35), 0 1px 3px rgba(60,0,25,0.35)';

/** Entrada: sube, se aclara el desenfoque y rebota apenas. Salida: sube y se desenfoca. */
function movimiento(f: number, fps: number, entra: number, sale: number) {
	const e = f - entra;
	const p = spring({frame: e, fps, config: {damping: 13, mass: 0.55, stiffness: 170}});
	const s = interpolate(f, [sale - SALIDA, sale], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return {
		opacity: interpolate(e, [0, 5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) * (1 - s),
		transform: `translateY(${(1 - p) * 42 - s * 34}px) scale(${0.88 + 0.12 * p})`,
		filter: `blur(${interpolate(e, [0, 7], [10, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) + s * 10}px)`,
	};
}

const Texto: React.FC<{t: string; estilo: EstiloRenglon; f: number; entra: number}> = ({t, estilo, f, entra}) => {
	const e = f - entra;
	if (estilo === 'pildora')
		return (
			<span style={{fontFamily: F.palo, fontWeight: 800, fontSize: 40, color: '#FFFFFF', background: ROSA_VIVO, padding: '8px 22px 10px', borderRadius: 999, boxShadow: '0 6px 18px rgba(210,33,97,0.35)'}}>
				{t.toLowerCase()}
			</span>
		);
	if (estilo === 'acento') {
		// Se "escribe" de izquierda a derecha, como trazo de mano.
		const r = interpolate(e, [0, 12], [100, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		return (
			<span style={{fontFamily: F.mano, fontWeight: 700, fontSize: 92, color: ROSA, WebkitTextStroke: '10px #FFFFFF', paintOrder: 'stroke fill', clipPath: `inset(-20% ${r}% -20% -5%)`, lineHeight: 1}}>
				{t}
			</span>
		);
	}
	if (estilo === 'marca') {
		const pop = spring({frame: e, fps: FPS, config: {damping: 8, mass: 0.5, stiffness: 220}});
		return (
			<span style={{display: 'inline-block', fontFamily: F.palo, fontWeight: 800, fontSize: 100, color: ROSA, WebkitTextStroke: '12px #FFFFFF', paintOrder: 'stroke fill', transform: `scale(${0.6 + 0.4 * pop})`, letterSpacing: -1}}>
				{t}
			</span>
		);
	}
	return (
		<span style={{fontFamily: F.palo, fontWeight: 800, fontSize: estilo === 'grande' ? 84 : 58, color: '#FFFFFF', textShadow: SOMBRA, letterSpacing: -0.5}}>
			{t.toLowerCase()}
		</span>
	);
};

const Pila: React.FC<{b: BloquePila; f: number}> = ({b, f}) => {
	const {fps} = useVideoConfig();
	const sale = Math.round(b.hasta * fps);
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: b.y ?? Y_FRASES, transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, textAlign: 'center'}}>
			{b.renglones.map((r, i) => {
				const entra = Math.round(r.d * fps);
				if (f < entra) return null;
				return (
					<div key={i} style={{...movimiento(f, fps, entra, sale), lineHeight: 1.12}}>
						<Texto t={r.t} estilo={r.estilo ?? 'base'} f={f} entra={entra} />
					</div>
				);
			})}
		</div>
	);
};

const Lista: React.FC<{b: BloqueLista; f: number}> = ({b, f}) => {
	const {fps} = useVideoConfig();
	return (
		<>
			{b.palabras.map((w, i) => {
				const entra = Math.round(w.d * fps);
				const sale = i + 1 < b.palabras.length ? Math.round(b.palabras[i + 1]!.d * fps) + 4 : Math.round(b.hasta * fps);
				if (f < entra || f >= sale) return null;
				return (
					<div key={i} style={{position: 'absolute', left: 0, right: 0, top: b.y ?? Y_FRASES, transform: 'translateY(-50%)', textAlign: 'center'}}>
						<div style={movimiento(f, fps, entra, sale)}>
							<span style={{fontFamily: F.fina, fontWeight: 600, fontSize: 118, color: '#FFFFFF', textShadow: SOMBRA, letterSpacing: 2}}>{w.t}</span>
						</div>
					</div>
				);
			})}
		</>
	);
};

const Flecha: React.FC<{b: BloqueFlecha; f: number}> = ({b, f}) => {
	const {fps} = useVideoConfig();
	const e = f - Math.round(b.desde * fps);
	const traza = interpolate(e, [0, 12], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const punta = interpolate(e, [10, 15], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const fuera = interpolate(f, [Math.round(b.hasta * fps) - SALIDA, Math.round(b.hasta * fps)], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const L = 420;
	return (
		<svg width={260} height={260} viewBox="0 0 260 260" style={{position: 'absolute', left: b.x - 130, top: b.y - 130, opacity: fuera, transform: `rotate(${(b.angulo ?? 0) + Math.sin(f / 6) * 2}deg) scaleX(${b.espejo ? -1 : 1})`, filter: 'drop-shadow(0 3px 6px rgba(60,0,25,0.35))'}}>
			<path d="M40 30 C 150 20, 220 90, 170 150 C 140 185, 110 200, 120 230" fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={traza * L} />
			<path d="M92 205 L120 232 L150 208" fill="none" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={punta} />
		</svg>
	);
};

const Aviso: React.FC<{b: BloqueAviso; f: number}> = ({b, f}) => {
	const {fps} = useVideoConfig();
	const o = interpolate(f, [Math.round(b.desde * fps), Math.round(b.desde * fps) + 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<AbsoluteFill style={{opacity: o, justifyContent: 'center', alignItems: 'center', padding: '0 110px', background: 'rgba(40,0,15,0.25)'}}>
			<div style={{fontFamily: F.palo, fontWeight: 800, fontSize: 46, lineHeight: 1.3, color: '#FFFFFF', textAlign: 'center', textShadow: SOMBRA}}>{b.texto}</div>
		</AbsoluteFill>
	);
};

/** Mockup con entrada de promoción: salta desde el costado girando, estallan rayos y destellos, y luego flota con brillo. */
const Producto: React.FC<{b: BloqueProducto; f: number}> = ({b, f}) => {
	const {fps} = useVideoConfig();
	const e = f - Math.round(b.desde * fps);
	const x = b.x ?? 180;
	const y = b.y ?? 580;
	const alto = b.alto ?? 430;
	const lado = x < 540 ? -1 : 1;
	const p = spring({frame: e, fps, config: {damping: 10, stiffness: 130, mass: 0.8}});
	const s = interpolate(f, [Math.round(b.hasta * fps) - 8, Math.round(b.hasta * fps)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const halo = interpolate(e, [3, 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) * (1 - s);
	const onda = interpolate(e, [5, 24], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const flota = Math.sin(e / 13) * 9;
	const brillo = -60 + ((e * 5) % 320);
	const R = alto * 0.62;
	const mascara = `url("${staticFile(b.src)}")`;
	return (
		<div style={{position: 'absolute', left: x, top: y, width: 0, height: 0}}>
			<svg width={R * 2} height={R * 2} viewBox="-100 -100 200 200" style={{position: 'absolute', left: -R, top: -R, opacity: halo * 0.9, transform: `rotate(${e * 0.9}deg) scale(${0.5 + 0.5 * halo})`}}>
				<defs>
					<radialGradient id="rayo" cx="0" cy="0" r="100" gradientUnits="userSpaceOnUse">
						<stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
						<stop offset="0.55" stopColor="#FFB8D0" stopOpacity="0.55" />
						<stop offset="1" stopColor="#FFB8D0" stopOpacity="0" />
					</radialGradient>
				</defs>
				{Array.from({length: 14}, (_, i) => (
					<path key={i} d="M0 0 L-9 -100 L9 -100Z" fill="url(#rayo)" transform={`rotate(${(i * 360) / 14})`} />
				))}
			</svg>
			<div style={{position: 'absolute', left: -R * 0.8, top: -R * 0.8, width: R * 1.6, height: R * 1.6, borderRadius: '50%', border: `8px solid ${ROSA_VIVO}`, opacity: (1 - onda) * 0.8, transform: `scale(${0.3 + onda * 1.1})`}} />
			<div style={{position: 'absolute', width: alto * 1.2, height: alto, left: -alto * 0.6, top: -alto / 2, opacity: Math.min(1, p * 2) * (1 - s), transform: `translate(${(1 - p) * lado * 420 + s * lado * 260}px, ${flota}px) rotate(${(1 - p) * lado * -38 + Math.sin(e / 17) * 3}deg) scale(${0.35 + 0.65 * p})`}}>
				<Img src={staticFile(b.src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', filter: 'drop-shadow(0 18px 22px rgba(60,0,25,0.4))'}} />
				<div style={{position: 'absolute', inset: 0, background: `linear-gradient(110deg, rgba(255,255,255,0) ${brillo - 14}%, rgba(255,255,255,0.65) ${brillo}%, rgba(255,255,255,0) ${brillo + 14}%)`, WebkitMaskImage: mascara, maskImage: mascara, WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat', WebkitMaskPosition: 'center', maskPosition: 'center'}} />
			</div>
			{[[-0.5, -0.42, 0], [0.5, -0.3, 5], [0.46, 0.4, 10], [-0.48, 0.34, 15]].map(([dx, dy, d], i) => {
				const k = Math.max(0, Math.sin((e - d - 4) / 7)) * halo;
				return (
					<svg key={i} width={54} height={54} viewBox="0 0 20 20" style={{position: 'absolute', left: dx * alto * 0.85 - 27, top: dy * alto - 27, opacity: k, transform: `scale(${0.4 + k * 0.8}) rotate(${e * 2}deg)`}}>
						<path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8Z" fill="#FFFFFF" stroke={ROSA_VIVO} strokeWidth={0.6} />
					</svg>
				);
			})}
			{b.nombre ? (
				<div style={{position: 'absolute', left: 0, top: alto / 2 + 14, opacity: halo, transform: `translateX(-50%) scale(${0.7 + 0.3 * halo})`, whiteSpace: 'nowrap', fontFamily: F.palo, fontWeight: 800, fontSize: 34, color: '#FFFFFF', background: ROSA_VIVO, padding: '6px 20px 8px', borderRadius: 999, boxShadow: '0 6px 18px rgba(210,33,97,0.4)'}}>{b.nombre}</div>
			) : null}
		</div>
	);
};

const activo = (b: Bloque, t: number) => t >= (b.tipo === 'pila' ? b.renglones[0]!.d : b.tipo === 'lista' ? b.palabras[0]!.d : b.desde) && t < b.hasta;

export const CapaFrases: React.FC<PropsCapaFrases> = ({video, bloques, sfx, sfx_db, zooms}) => {
	cargar();
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = f / fps;
	const aviso = bloques.find((b): b is BloqueAviso => b.tipo === 'aviso' && activo(b, t));
	const z = zoomEn(zooms, t);
	const desenfoque = aviso ? interpolate(f, [Math.round(aviso.desde * fps), Math.round(aviso.desde * fps) + 8], [0, 22], {extrapolateRight: 'clamp'}) : 0;
	return (
		<AbsoluteFill style={{backgroundColor: '#000'}}>
			<AbsoluteFill style={{filter: desenfoque ? `blur(${desenfoque}px)` : undefined, transformOrigin: `${z.cx}px ${z.cy}px`, transform: `scale(${z.escala * (desenfoque ? 1.06 : 1)})`}}>
				<Video src={staticFile(video)} objectFit="cover" style={{width: '100%', height: '100%'}} />
			</AbsoluteFill>
			{bloques.map((b, i) => {
				if (!activo(b, t)) return null;
				if (b.tipo === 'pila') return <Pila key={i} b={b} f={f} />;
				if (b.tipo === 'lista') return <Lista key={i} b={b} f={f} />;
				if (b.tipo === 'producto') return <Producto key={i} b={b} f={f} />;
				if (b.tipo === 'flecha') return <Flecha key={i} b={b} f={f} />;
				return <Aviso key={i} b={b} f={f} />;
			})}
			{sfx
				? eventosSonido(bloques, sfx_db).map((e, i) => (
						<Sequence key={i} from={e.cuadro} durationInFrames={2 * FPS}>
							<Audio src={staticFile(`${sfx}/${e.archivo}.wav`)} volume={10 ** (e.db / 20)} />
						</Sequence>
					))
				: null}
		</AbsoluteFill>
	);
};
