import React from 'react';
import {interpolate, spring} from 'remotion';

/**
 * Escenas de uso para BrollFrases (productos que no se toman): antes y después, espuma en la mano, fórmula en gota,
 * toallita que sale del paquete, salir de casa al hotel, gel que fluye, el kit completo, ropa de verano tendida (`verano`),
 * sentido del lavado (`direccion`) y enjuague (`enjuague`), y tres salidas muy juntas (`cercania`: `etiquetas` = las ya nombradas, la última se enciende ahora),
 * cuatro productos en fila donde destacan los tres que hidratan o, con `foco` 0, el que limpia (`cuatro`), y la caja en el buró mientras duerme (`dormir`). Mismo estilo que `dia`/`noche`:
 * ingredientes que gotean al paquete (`ingredientes`: `etiquetas` = los nombrados hasta ahora), bambú que se vuelve toallita (`bambu`), lo de atrás no pasa adelante (`germenes`; con etiqueta `regreso` intenta volver y se bloquea),
 * gel en la mano (`mano`), dedos que lo deslizan (`deslizar`), reloj que avanza y el gel sigue (`dura`) y una sola aplicación (`unavez`). Mismo trazo:
 * blanco con trazo rosa, saltos con rebote. No dibujan partes íntimas. `capa` dice si va detrás o delante del producto.
 */

export type EscenaUso = 'momento' | 'espuma' | 'marca' | 'gota' | 'toallita' | 'viaje' | 'gel' | 'kit' | 'verano' | 'direccion' | 'enjuague' | 'cercania' | 'cuatro' | 'dormir' | 'mano' | 'deslizar' | 'dura' | 'unavez' | 'ingredientes' | 'bambu' | 'germenes';
export const ESCENAS_USO: readonly string[] = ['momento', 'espuma', 'marca', 'gota', 'toallita', 'viaje', 'gel', 'kit', 'verano', 'direccion', 'enjuague', 'cercania', 'cuatro', 'dormir', 'mano', 'deslizar', 'dura', 'unavez', 'ingredientes', 'bambu', 'germenes'];
export type FraseUso = {escena?: string; foco?: number; chip?: string; etiquetas?: string[]; palabras: {t: string; d: number}[]};
type Lugar = {x: number; esc: number; op: number; y: number};

const ROSA = '#D22161';
const FAM = 'Broll Montserrat';
const limpio = (t: string) => t.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');

/** Dónde va cada producto en la escena. `n` = cuántos productos hay. */
export const lugarUso = (fr: FraseUso, i: number, n: number): Lugar => {
	const foco = fr.foco ?? -1;
	const fuera = {x: 540 + (i === 0 ? -1 : 1) * 900, esc: 0.7, op: 0, y: 100};
	if (foco >= 0 && foco !== i && fr.escena !== 'kit' && fr.escena !== 'cuatro') return fuera;
	switch (fr.escena) {
		case 'direccion': return {x: 540, esc: 0.8, op: 1, y: 30};
		case 'ingredientes': return {x: 540, esc: 1.05, op: 1, y: 50};
		case 'bambu': return {x: 565, esc: 0.66, op: 1, y: 110};
		case 'germenes': return {x: 540, esc: 0.8, op: 1, y: 30};
		case 'enjuague': return {x: 290, esc: 0.95, op: 1, y: 30};
		case 'momento': if (n === 3 && foco < 0) return {x: [250, 540, 830][i] ?? 540, esc: [0.72, 0.62, 0.5][i] ?? 0.6, op: 1, y: 20};
			return foco >= 0 || n === 1 ? {x: 540, esc: 1.05, op: 1, y: 0} : {x: i === 0 ? 300 : 710, esc: i === 0 ? 0.8 : 0.85, op: 1, y: 40};
		case 'espuma': return {x: 310, esc: 1.02, op: 1, y: 30};
		case 'mano': case 'deslizar': return {x: 290, esc: 1, op: 1, y: 30};
		case 'dura': return {x: 290, esc: 1.05, op: 1, y: 30};
		case 'unavez': return {x: 540, esc: 0.72, op: 1, y: -250};
		case 'marca': return {x: 540, esc: 1.2, op: 1, y: 30};
		case 'gota': return {x: 330, esc: 1.1, op: 1, y: 30};
		case 'toallita': return {x: 540, esc: 1.2, op: 1, y: 0};
		case 'viaje': return {x: 540, esc: 0.66, op: 1, y: -185};
		case 'gel': return {x: 330, esc: 1.05, op: 1, y: 30};
		case 'kit': return i === 0 ? {x: 500, esc: 0.98, op: 1, y: -40} : i === 1 ? {x: 175, esc: 0.74, op: 1, y: -40} : {x: 870, esc: 0.58, op: 1, y: -40};
		case 'cuatro': return (foco === 0
			? [{x: 540, esc: 1.12, op: 1, y: 0}, {x: 130, esc: 0.5, op: 0.4, y: -20}, {x: 540, esc: 0.4, op: 0, y: 0}, {x: 950, esc: 0.5, op: 0.4, y: -20}]
			: [{x: 95, esc: 0.42, op: 0.4, y: -20}, {x: 320, esc: 0.78, op: 1, y: -20}, {x: 620, esc: 0.78, op: 1, y: -20}, {x: 915, esc: 0.72, op: 1, y: -20}])[i] ?? fuera;
		case 'dormir': return {x: 225, esc: 0.8, op: 1, y: -150};
		default: return fuera;
	}
};

const Pill: React.FC<{x: number; y: number; e: number; t: string; tam?: number; relleno?: boolean; punto?: boolean}> = ({x, y, e, t, tam = 40, relleno, punto}) => (
	<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${Math.max(0, 0.3 + 0.7 * e)})`, opacity: Math.min(1, e * 2), display: 'flex', alignItems: 'center', gap: 12, background: relleno ? ROSA : '#FFFFFF', color: relleno ? '#FFFFFF' : ROSA, borderRadius: 999, padding: '9px 28px 12px', whiteSpace: 'nowrap', fontFamily: FAM, fontWeight: 800, fontSize: tam, boxShadow: '0 12px 30px rgba(120,10,50,0.25)'}}>
		{punto ? <div style={{width: 18, height: 18, borderRadius: '50% 50% 50% 0', transform: 'rotate(135deg)', background: ROSA}} /> : null}
		{t}
	</div>
);

const Toallita: React.FC<{w: number; f: number}> = ({w, f}) => (
	<svg width={w} height={w} viewBox="0 0 200 200" style={{overflow: 'visible'}}>
		<path d={`M22 30 Q60 ${14 + Math.sin(f / 7) * 8} 100 28 T178 26 Q${190 + Math.sin(f / 8) * 6} 100 176 174 Q140 ${188 + Math.sin(f / 6) * 7} 100 174 T24 176 Q${12 + Math.sin(f / 9) * 6} 100 22 30Z`} fill="#FFFFFF" stroke="#FFB8C9" strokeWidth={6} />
		{[60, 100, 140].map((y) => (
			<path key={y} d={`M46 ${y} q18 -10 36 0 t36 0 t36 0`} fill="none" stroke="#FFD2DF" strokeWidth={6} strokeLinecap="round" />
		))}
	</svg>
);

const Puff: React.FC<{x: number; y: number; r: number; op?: number}> = ({x, y, r, op = 1}) => (
	<div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', opacity: op, background: 'radial-gradient(circle at 35% 30%, #FFFFFF 45%, #FFE3EC 100%)', boxShadow: 'inset -4px -6px 12px rgba(210,33,97,0.14), 0 6px 14px rgba(120,10,50,0.12)'}} />
);

const Gota: React.FC<{x: number; y: number; w: number; nivel: number; f: number; op?: number; id: string; color?: string}> = ({x, y, w, nivel, f, op = 1, id, color = '#FF7FA6'}) => {
	const h = 230 - nivel * 190;
	const ola = `M-20 ${h} ${[0, 1, 2, 3].map((k) => `Q${k * 60 + 10} ${h + (k % 2 ? 12 : -12) * Math.sin(f / 6)} ${k * 60 + 40} ${h}`).join(' ')} V260 H-20Z`;
	return (
		<svg width={w} height={w * 1.25} viewBox="0 0 200 250" style={{position: 'absolute', left: x - w / 2, top: y - w * 0.62, opacity: op, overflow: 'visible', filter: 'drop-shadow(0 16px 26px rgba(120,10,50,0.25))'}}>
			<defs><clipPath id={id}><path d="M100 10 C140 75 182 112 182 160 A82 82 0 0 1 18 160 C18 112 60 75 100 10Z" /></clipPath></defs>
			<path d="M100 10 C140 75 182 112 182 160 A82 82 0 0 1 18 160 C18 112 60 75 100 10Z" fill="#FFFFFF" />
			<g clipPath={`url(#${id})`}><path d={ola} fill={color} /></g>
			<path d="M100 10 C140 75 182 112 182 160 A82 82 0 0 1 18 160 C18 112 60 75 100 10Z" fill="none" stroke={ROSA} strokeWidth={7} />
			<path d="M48 165 A52 52 0 0 0 78 208" fill="none" stroke="#FFFFFF" strokeWidth={11} strokeLinecap="round" opacity={0.9} />
		</svg>
	);
};

const Casa: React.FC<{tipo: 'casa' | 'hotel'; f: number}> = ({tipo, f}) =>
	tipo === 'casa' ? (
		<svg width={230} height={230} viewBox="0 0 200 200">
			<path d="M36 92 V178 H164 V92" fill="#FFFFFF" stroke={ROSA} strokeWidth={7} strokeLinejoin="round" />
			<path d="M16 102 L100 28 L184 102" fill="none" stroke={ROSA} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
			<rect x={82} y={120} width={36} height={58} rx={6} fill="#FF9FBC" stroke={ROSA} strokeWidth={6} />
		</svg>
	) : (
		<svg width={270} height={330} viewBox="0 0 200 244">
			<rect x={30} y={44} width={140} height={192} rx={10} fill="#FFFFFF" stroke={ROSA} strokeWidth={7} />
			<rect x={44} y={8} width={112} height={40} rx={10} fill={ROSA} />
			<text x={100} y={37} textAnchor="middle" fontFamily={FAM} fontWeight={800} fontSize={25} fill="#FFFFFF">HOTEL</text>
			{Array.from({length: 9}, (_, i) => (
				<rect key={i} x={50 + (i % 3) * 38} y={66 + Math.floor(i / 3) * 40} width={24} height={26} rx={5} fill={Math.sin(f / 9 + i * 1.9) > 0 ? '#FFC24D' : '#FFD2DF'} />
			))}
			<path d="M80 236 V196 A20 20 0 0 1 120 196 V236Z" fill="#FF9FBC" stroke={ROSA} strokeWidth={6} />
		</svg>
	);

export const EscenasUso: React.FC<{fr: FraseUso; f: number; d0: number; fps: number; capa: 'atras' | 'frente'; escDia: boolean}> = ({fr, f, d0, fps, capa, escDia}) => {
	const e = f - d0;
	const ent = (retraso: number) => spring({frame: e - retraso, fps, config: {damping: 12, stiffness: 160, mass: 0.6}});
	const cuando = (r: RegExp) => { const w = fr.palabras.find((p) => r.test(limpio(p.t))); return w ? Math.round(w.d * fps) : 1e6; };
	const desde = (c: number) => spring({frame: f - c, fps, config: {damping: 10, stiffness: 190, mass: 0.6}});
	const va = (a: number, b: number, x = e) => interpolate(x, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	const chip = fr.chip ? <Pill x={540} y={945} e={ent(3)} t={fr.chip} tam={46} /> : null;
	const frente = capa === 'frente';

	if (fr.escena === 'momento') {
		if (frente) return null;
		const y = 1035, xa = 220, xb = 860, L = xb - xa, linea = va(0, 14);
		const nodos = [{x: xa, t: 'antes', s: desde(cuando(/^(antes|pre)$/))}, {x: xb, t: 'después', s: desde(cuando(/^(despues|post)$/))}];
		const viaja = fr.foco === undefined || fr.foco < 0 ? 0 : interpolate(f, [cuando(/^antes$/), cuando(/^despues$/) + 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		const late = 1 + 0.09 * Math.max(0, Math.sin(f / 5)) ** 6;
		return (
			<>
				<div style={{position: 'absolute', left: xa, top: y - 6, width: L * linea, height: 12, borderRadius: 6, background: escDia ? '#FFFFFF' : '#FF9FBC'}} />
				<svg width={150} height={150} viewBox="0 0 200 200" style={{position: 'absolute', left: 465, top: y - 75, transform: `scale(${ent(6) * late})`}}>
					<circle cx={100} cy={100} r={94} fill="#FFFFFF" />
					<path fill={ROSA} transform="translate(100 104) scale(0.62) translate(-100 -100)" d="M100 172 C40 128 18 98 18 68 C18 42 38 24 62 24 C80 24 92 34 100 48 C108 34 120 24 138 24 C162 24 182 42 182 68 C182 98 160 128 100 172Z" />
				</svg>
				{nodos.map((m) => (
					<React.Fragment key={m.t}>
						<svg width={92} height={92} viewBox="0 0 46 46" style={{position: 'absolute', left: m.x - 46, top: y - 46, transform: `scale(${0.62 + 0.38 * m.s})`}}>
							<circle cx={23} cy={23} r={20} fill={m.s > 0.4 ? ROSA : '#FFFFFF'} stroke="#FFFFFF" strokeWidth={4} />
							<path d="M13 24 L20 31 L33 16" fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" style={{transform: `scale(${m.s})`, transformOrigin: '23px 23px'}} />
						</svg>
						<Pill x={m.x} y={y + 96} e={m.s} t={m.t} tam={46} />
					</React.Fragment>
				))}
				{viaja > 0 ? (
					<div style={{position: 'absolute', left: xa + L * viaja - 70, top: y - 70 - Math.abs(Math.sin(viaja * Math.PI * 2)) * 90 + 250 * 0, transform: `rotate(${-14 + viaja * 28}deg)`}}>
						<Toallita w={140} f={f} />
					</div>
				) : null}
			</>
		);
	}
	if (fr.escena === 'espuma') {
		if (!frente) return null;
		const x0 = 350, y0 = 1120, x1 = 770, y1 = 1400, m = va(8, 36), mano = ent(2);
		const mont = [[0, 0, 62], [-68, 22, 50], [66, 24, 52], [-34, -44, 48], [36, -48, 46], [0, -84, 38], [-96, 46, 34], [98, 48, 34], [6, 40, 60]];
		return (
			<>
				<svg width={420} height={420} viewBox="0 0 210 210" style={{position: 'absolute', left: x1 - 210, top: y1 - 190, transform: `translateY(${(1 - mano) * 300}px) rotate(-4deg)`, opacity: Math.min(1, mano * 2), filter: 'drop-shadow(0 18px 26px rgba(120,10,50,0.25))'}}>
					{/* mano abierta, vista de frente */}
					<g fill="#FFFFFF" stroke={ROSA} strokeWidth={5} strokeLinejoin="round">
						<rect x={50} y={30} width={26} height={96} rx={13} transform="rotate(-10 63 126)" />
						<rect x={78} y={10} width={27} height={110} rx={13.5} transform="rotate(-3 91 120)" />
						<rect x={107} y={10} width={27} height={110} rx={13.5} transform="rotate(4 120 120)" />
						<rect x={135} y={34} width={25} height={92} rx={12.5} transform="rotate(12 147 126)" />
						<rect x={44} y={92} width={28} height={88} rx={14} transform="rotate(-42 58 176)" />
						<path d="M54 106 H156 V150 C156 176 142 186 136 192 V210 H76 V192 C62 184 54 172 54 150Z" />
					</g>
					<path d="M57 98 H153 V160 H70 L57 140Z" fill="#FFFFFF" />
				</svg>
				{mont.map(([dx, dy, r], i) => {
					const s = spring({frame: e - 14 - i * 3, fps, config: {damping: 9, stiffness: 140, mass: 0.6}});
					return <Puff key={i} x={x1 + dx! * 1.1} y={y1 + 60 + dy!} r={Math.max(0, r! * s * (1 + 0.03 * Math.sin(f / 8 + i)))} />;
				})}
				{m < 1 ? Array.from({length: 9}, (_, i) => {
					const v = va(5 + i * 3, 17 + i * 3);
					return v > 0 && v < 1 ? <Puff key={i} x={x0 + (x1 - x0) * v} y={y0 + (y1 + 10 - y0) * v - Math.sin(v * Math.PI) * 170} r={14 + 20 * v} /> : null;
				}) : null}
				{Array.from({length: 6}, (_, i) => {
					const v = ((e * 1.6 + i * 22) % 120) / 120;
					return <div key={`b${i}`} style={{position: 'absolute', left: x1 - 130 + i * 50 + Math.sin(f / 9 + i) * 14, top: y1 - 90 - v * 260, width: 20 + i * 5, height: 20 + i * 5, borderRadius: '50%', border: '4px solid #FFFFFF', background: 'rgba(255,255,255,0.35)', opacity: va(20, 30) * (1 - v)}} />;
				})}
				{chip}
			</>
		);
	}
	if (fr.escena === 'marca') {
		if (!frente)
			return (
				<svg width={1080} height={1080} viewBox="-540 -540 1080 1080" style={{position: 'absolute', left: 0, top: 780, transform: `rotate(${f * 0.8}deg) scale(${0.76 * ent(0)})`}}>
					{Array.from({length: 14}, (_, i) => <path key={i} d="M0 0 L-38 -520 L38 -520Z" fill="#FFFFFF" opacity={0.34} transform={`rotate(${(i * 360) / 14})`} />)}
					<circle r={300} fill="rgba(255,255,255,0.55)" />
				</svg>
			);
		return <>{(fr.etiquetas ?? []).map((t, i) => <Pill key={t} x={i % 2 ? 850 : 230} y={1180 + i * 170 + Math.sin(f / 13 + i) * 8} e={ent(4 + i * 5)} t={t} />)}{chip}</>;
	}
	if (fr.escena === 'gota') {
		if (!frente) return null;
		const cae = va(0, 9) ** 2, n = va(9, 34);
		return (
			<>
				<Gota x={745} y={1030 + 270 * cae} w={150 + 170 * ent(6)} nivel={n} f={f} id="gota-uso" />
				{[0, 1].map((i) => { const v = va(9 + i * 6, 30 + i * 6); return v > 0 && v < 1 ? <div key={i} style={{position: 'absolute', left: 745 - 170 - v * 60, top: 1310 - 170 - v * 60, width: 340 + v * 120, height: 340 + v * 120, borderRadius: '50%', border: `6px solid rgba(255,255,255,${1 - v})`}} /> : null; })}
				{(fr.etiquetas ?? []).map((t, i) => <Pill key={t} x={745} y={1575 + i * 90} e={ent(14 + i * 6)} t={t} punto />)}
				{chip}
			</>
		);
	}
	if (fr.escena === 'toallita') {
		const s = spring({frame: e - 8, fps, config: {damping: 13, stiffness: 90, mass: 0.9}});
		if (!frente) return <div style={{position: 'absolute', left: 540 - 150, top: 1330 - 250 * s, transform: `rotate(${(1 - s) * 10 + Math.sin(f / 12) * 3}deg)`}}><Toallita w={300} f={f} /></div>;
		return <>{(fr.etiquetas ?? []).map((t, i) => <Pill key={t} x={i % 2 ? 850 : 220} y={1180 + i * 60} e={ent(16 + i * 6)} t={t} />)}{chip}</>;
	}
	if (fr.escena === 'viaje') {
		const cHotel = cuando(/^hotel$/), h = desde(cHotel), anda = interpolate(e, [10, 50], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		const sal = ent(0);
		if (!frente)
			return (
				<>
					<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
						<path d="M250 1140 Q540 900 830 1140" fill="none" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" strokeDasharray="4 30" strokeDashoffset={-e * 0.8} opacity={sal} />
						{(() => { const v = anda, x = (1 - v) ** 2 * 250 + 2 * v * (1 - v) * 540 + v * v * 830, y = (1 - v) ** 2 * 1140 + 2 * v * (1 - v) * 900 + v * v * 1140; return <circle cx={x} cy={y} r={22} fill={ROSA} stroke="#FFFFFF" strokeWidth={7} />; })()}
					</svg>
					<div style={{position: 'absolute', left: 80, top: 1130, transform: `scale(${sal})`, opacity: 1 - 0.45 * anda}}><Casa tipo="casa" f={f} /></div>
					<div style={{position: 'absolute', left: 755, top: 1060, transform: `scale(${h})`, transformOrigin: '50% 100%'}}><Casa tipo="hotel" f={f} /></div>
					<Pill x={195} y={1410} e={sal} t="tu casa" />
					<Pill x={890} y={1440} e={h} t="hotel" relleno />
				</>
			);
		// La maleta va delante del paquete: parece que las toallitas viajan dentro.
		return (
			<div style={{position: 'absolute', left: 540 - 190, top: 1440 + Math.abs(Math.sin(e / 5)) * -10, transform: `rotate(${Math.sin(e / 5) * 2}deg) scale(${ent(1)})`, transformOrigin: '50% 100%', filter: 'drop-shadow(0 20px 30px rgba(120,10,50,0.3))'}}>
				<svg width={380} height={270} viewBox="0 0 380 270">
					<circle cx={80} cy={250} r={18} fill="#5A1745" /><circle cx={300} cy={250} r={18} fill="#5A1745" />
					<rect x={8} y={14} width={364} height={230} rx={34} fill={ROSA} stroke="#FFFFFF" strokeWidth={8} />
					<path d="M90 18 V240 M290 18 V240" stroke="#FF9FBC" strokeWidth={14} />
					<rect x={140} y={96} width={100} height={60} rx={16} fill="#FFFFFF" />
					<path d="M190 148 C172 134 164 126 164 117 C164 109 170 104 177 104 C183 104 187 107 190 112 C193 107 197 104 203 104 C210 104 216 109 216 117 C216 126 208 134 190 148Z" fill={ROSA} />
				</svg>
			</div>
		);
	}
	if (fr.escena === 'gel') {
		if (!frente) return null;
		// Gota de gel que cae y se llena; debajo, lo que trae la fórmula.
		const cae = va(0, 9) ** 2;
		return (
			<>
				<Gota x={760} y={950 + 210 * cae} w={130 + 120 * ent(4)} nivel={va(9, 34)} f={f} id="gota-gel" color="#A99BDB" />
				{(fr.etiquetas ?? []).map((t, i) => <Pill key={t} x={760} y={1400 + i * 105 + Math.sin(f / 13 + i) * 5} e={ent(8 + i * 8)} t={t} tam={42} punto />)}
				{chip}
			</>
		);
	}
	if (fr.escena === 'verano') {
		// Playa y tendedero: el sol y las olas siempre; el traje de baño y el panti caen en la cuerda cuando los nombra.
		if (frente) return null;
		const traje = desde(cuando(/^traje$/)), panti = desde(cuando(/^pant(y|i|ie)s$/)), sol = 1;
		const ya = fr.etiquetas?.includes('traje') ?? false;
		const ola = (y: number, v: number, c: string) => <path d={`M-40 ${y} ${Array.from({length: 8}, (_, k) => `q75 ${(k % 2 ? 34 : -34) * (0.7 + 0.3 * Math.sin(f / 10 + v))} 150 0`).join(' ')} V1960 H-40Z`} transform={`translate(${Math.sin(f / 16 + v) * 26 - 20} 0)`} fill={c} />;
		const prenda = (x: number, q: number, fase: number, dib: React.ReactNode) => (
			<g transform={`translate(${x} ${1120 - (1 - q) * 240}) rotate(${Math.sin(f / 11 + fase) * 5}) scale(${Math.max(0, q)})`} opacity={Math.min(1, q * 2)}>{dib}</g>
		);
		return (
			<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
				<g transform={`translate(540 1330) scale(${sol})`}>
					<g transform={`rotate(${f * 0.7})`}>{Array.from({length: 14}, (_, i) => <rect key={i} x={-13} y={-345} width={26} height={90} rx={13} fill="#FFC24D" transform={`rotate(${(i * 360) / 14})`} />)}</g>
					<circle r={215 + Math.sin(f / 9) * 6} fill="#FFC24D" stroke="#FFFFFF" strokeWidth={10} />
				</g>
				{ola(1560, 0, '#FFB8C9')}{ola(1640, 2, '#FF7FA6')}{ola(1730, 4, ROSA)}
				{fr.etiquetas?.length ? (
					<>
						<path d="M-20 1080 Q540 1160 1100 1080" fill="none" stroke="#FFFFFF" strokeWidth={10} />
						{prenda(320, ya ? 1 : traje, 0, (
							<g strokeLinejoin="round">
								<path d="M-70 0 C-72 60 -96 84 -92 130 C-88 180 -78 206 -98 262 C-70 300 -36 322 -24 366 H24 C36 322 70 300 98 262 C78 206 88 180 92 130 C96 84 72 60 70 0 H46 C44 60 30 84 0 84 C-30 84 -44 60 -46 0Z" fill={ROSA} stroke="#FFFFFF" strokeWidth={8} />
								{[[-46, 150], [10, 130], [50, 180], [-20, 210], [36, 250], [-52, 254], [0, 300]].map(([a, b]) => <circle key={`${a}`} cx={a} cy={b} r={11} fill="#FFFFFF" opacity={0.9} />)}
								{[-58, 58].map((a) => <rect key={a} x={a - 9} y={-30} width={18} height={54} rx={7} fill="#FFC24D" />)}
							</g>
						))}
						{prenda(770, panti, 2, (
							<g strokeLinejoin="round">
								<path d="M-130 0 H130 L122 62 C76 74 44 110 30 168 H-30 C-44 110 -76 74 -122 62Z" fill="#FFFFFF" stroke={ROSA} strokeWidth={8} />
								<path d="M-127 24 H127" stroke="#FF9FBC" strokeWidth={8} />
								<path d="M0 40 C-26 22 -24 4 -10 6 C-4 7 0 12 0 16 C0 12 4 7 10 6 C24 4 26 22 0 40Z" fill={ROSA} />
								{[-104, 104].map((a) => <rect key={a} x={a - 9} y={-30} width={18} height={54} rx={7} fill="#FFC24D" />)}
							</g>
						))}
					</>
				) : null}
			</svg>
		);
	}
	if (fr.escena === 'direccion') {
		// Sentido del lavado: la espuma avanza de "adelante" a "atrás" y se enciende cada punto cuando lo dice.
		if (frente) return null;
		const y = 1040, xa = 200, xb = 880, cA = cuando(/^adelante$/), cB = cuando(/^atras$/), suelto = cA > 1e5;
		const a = suelto ? 1 : desde(cA), b = suelto ? va(22, 28) : desde(cB), v = suelto ? va(4, 26) : interpolate(f, [cA, cB + 5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
		return (
			<>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					<path d={`M${xa} ${y} H${xb}`} stroke="#FFFFFF" strokeWidth={26} strokeLinecap="round" opacity={ent(0)} />
					<path d={`M${xa} ${y} H${xa + (xb - xa) * v}`} stroke={ROSA} strokeWidth={14} strokeLinecap="round" opacity={v > 0 ? 1 : 0} />
					{[0.3, 0.5, 0.7].map((q, i) => <path key={q} d={`M${xa + (xb - xa) * q - 14} ${y - 62} l28 24 l-28 24`} fill="none" stroke={ROSA} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" opacity={0.3 + 0.7 * Math.max(0, Math.sin(f / 4 - i * 1.1))} />)}
				</svg>
				{[{x: xa, s: a, t: 'adelante'}, {x: xb, s: b, t: 'atrás'}].map((m) => (
					<React.Fragment key={m.t}>
						<div style={{position: 'absolute', left: m.x - 34, top: y - 34, width: 68, height: 68, borderRadius: 34, background: m.s > 0.5 ? ROSA : '#FFFFFF', border: '8px solid #FFFFFF', boxSizing: 'border-box', transform: `scale(${0.8 + 0.3 * m.s})`, boxShadow: '0 8px 20px rgba(120,10,50,0.25)'}} />
						<Pill x={m.x} y={y + 100} e={m.s} t={m.t} tam={46} />
					</React.Fragment>
				))}
				{fr.etiquetas?.includes('toallita') ? <div style={{position: 'absolute', left: xa + (xb - xa) * v - 85, top: y - 95, opacity: ent(0), transform: `rotate(${-12 + v * 24}deg)`}}><Toallita w={170} f={f} /></div> : v > 0 && v < 1 ? [[0, 0, 44], [-38, 12, 32], [36, 14, 30], [-8, -32, 30], [-70, 20, 20]].map(([dx, dy, r], i) => <Puff key={i} x={xa + (xb - xa) * v + dx!} y={y + dy!} r={r!} />) : null}
			</>
		);
	}
	if (fr.escena === 'enjuague') {
		// Regadera: cae agua y la espuma se va.
		if (!frente) return null;
		const q = ent(0), x = 750, va2 = va(12, 40);
		return (
			<>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					{Array.from({length: 24}, (_, i) => { const v = ((e * 2.1 + i * 17) % 60) / 60, dx = ((i * 37) % 11) / 10 - 0.5; return e > 5 ? <path key={i} transform={`translate(${x + dx * (190 + v * 90)} ${1120 + v * 420})`} d="M0 -22 C9 -6 13 2 13 10 A13 13 0 0 1 -13 10 C-13 2 -9 -6 0 -22Z" fill="#7CC8F5" stroke="#FFFFFF" strokeWidth={4} opacity={1 - v * 0.5} /> : null; })}
					<g transform={`translate(${x} ${1060 - (1 - q) * 200})`} opacity={Math.min(1, q * 2)}>
						<path d="M0 -20 V-70 Q0 -100 40 -100 H400" fill="none" stroke="#FFFFFF" strokeWidth={30} strokeLinecap="round" />
						<path d="M0 -20 V-70 Q0 -100 40 -100 H400" fill="none" stroke={ROSA} strokeWidth={14} strokeLinecap="round" />
						<path d="M-130 40 C-130 -24 -70 -44 0 -44 C70 -44 130 -24 130 40Z" fill="#FFFFFF" stroke={ROSA} strokeWidth={8} /><rect x={-140} y={34} width={280} height={24} rx={12} fill={ROSA} />
					</g>
					<ellipse cx={x} cy={1640} rx={230 * q} ry={34 * q} fill="rgba(124,200,245,0.55)" stroke="#FFFFFF" strokeWidth={6} />
				</svg>
				{[[0, 0, 62], [-72, 20, 50], [70, 22, 52], [-34, -46, 46], [38, -46, 44], [-120, 34, 32], [122, 34, 32]].map(([dx, dy, r], i) => { const k = Math.max(0, 1 - va2 * (1 + i * 0.12)); return k > 0 ? <Puff key={i} x={x + dx! * (1 + va2 * 0.7)} y={1590 + dy! + va2 * 30} r={r! * k} op={Math.min(1, k * 1.6)} /> : null; })}
				{chip}
			</>
		);
	}
	if (fr.escena === 'cercania') {
		// Esquema, no anatomía: una pista de "adelante" a "atrás" con tres puntos muy juntos que se encienden al nombrarlos.
		if (!frente) return null;
		const ya = fr.etiquetas ?? [], primera = ya.length === 0, xs = [270, 540, 810], cy = 1330, r = 118;
		const cA = cuando(/^adelante$/), cB = cuando(/^atras$/), v = primera ? interpolate(f, [cA, cB + 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
		const a = primera ? desde(cA) : 1, b = primera ? desde(cB) : 1, tarjeta = primera ? ent(0) : 1;
		const dibujo = (i: number, c: string) =>
			i === 0 ? <path d="M50 12 C68 40 82 54 82 70 A32 32 0 0 1 18 70 C18 54 32 40 50 12Z" fill={c} />
			: i === 1 ? (
				<g><rect x={14} y={20} width={72} height={66} rx={10} fill="none" stroke={c} strokeWidth={8} /><path d="M14 40 H86 M34 10 V28 M66 10 V28" stroke={c} strokeWidth={8} strokeLinecap="round" /><path d="M50 46 C58 58 63 63 63 69 A13 13 0 0 1 37 69 C37 63 42 58 50 46Z" fill={c} /></g>
			) : (
				<g fill="none" stroke={c} strokeWidth={8} strokeLinejoin="round"><ellipse cx={36} cy={36} rx={22} ry={26} /><ellipse cx={36} cy={36} rx={7} ry={9} /><path d="M36 10 H68 C82 10 90 22 90 36 V88 L80 80 L70 88 L60 80 L50 88 V58" /></g>
			);
		return (
			<>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					<path d={`M230 1050 H${230 + 515 * v}`} stroke={ROSA} strokeWidth={14} strokeLinecap="round" opacity={v > 0 ? 1 : 0} />
					{v > 0.95 ? <path d="M722 1020 L756 1050 L722 1080" fill="none" stroke={ROSA} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" /> : null}
				</svg>
				<Pill x={210} y={1050} e={a} t="adelante" tam={46} />
				<Pill x={880} y={1050} e={b} t="atrás" tam={46} />
				<div style={{position: 'absolute', left: 90, top: 1150, width: 900, height: 480, borderRadius: 240, background: 'rgba(255,255,255,0.6)', border: '6px solid #FFFFFF', boxSizing: 'border-box', transform: `scale(${tarjeta})`, boxShadow: '0 24px 50px rgba(120,10,50,0.18)'}} />
				{xs.map((x, i) => {
					const nueva = i === ya.length - 1, s = nueva ? ent(6) : i < ya.length ? 1 : 0, late = nueva ? 1 + 0.04 * Math.sin(f / 4) : 1;
					return (
						<React.Fragment key={x}>
							<div style={{position: 'absolute', left: x - r, top: cy - r, width: 2 * r, height: 2 * r, borderRadius: '50%', boxSizing: 'border-box', background: s > 0.4 ? ROSA : '#FFFFFF', border: '8px solid #FFFFFF', transform: `scale(${(primera ? ent(4 + i * 4) : 1) * (0.86 + 0.14 * s) * late})`, boxShadow: '0 12px 30px rgba(120,10,50,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
								{s > 0.05 ? <svg width={130} height={130} viewBox="0 0 100 100" style={{transform: `scale(${s})`}}>{dibujo(i, '#FFFFFF')}</svg> : <div style={{fontFamily: FAM, fontWeight: 800, fontSize: 92, color: '#FF9FBC'}}>{i + 1}</div>}
							</div>
							{i < ya.length ? <Pill x={x} y={1525} e={s} t={ya[i]!} tam={i === 1 ? 33 : 40} /> : null}
						</React.Fragment>
					);
				})}
				{chip}
			</>
		);
	}
	if (fr.escena === 'kit') {
		if (!frente) return <div style={{position: 'absolute', left: 500 - 250, top: 1080, width: 500, height: 620, borderRadius: 250, background: 'rgba(255,255,255,0.5)', transform: `scale(${ent(0)})`}} />;
		const xs = [495, 165, 870];
		return <>{(fr.etiquetas ?? []).map((t, i) => <Pill key={t} x={xs[i]!} y={1712} e={ent(4 + i * 5)} t={t} tam={i ? 34 : 38} relleno={i === 0} />)}{chip}</>;
	}
	if (fr.escena === 'cuatro') {
		// Cuatro productos: se numeran los tres que hidratan; con foco 0 pasa al frente el que limpia.
		const limpia = fr.foco === 0;
		if (!frente) return limpia ? <div style={{position: 'absolute', left: 540 - 270, top: 1100, width: 540, height: 600, borderRadius: 270, background: 'rgba(255,255,255,0.5)', transform: `scale(${ent(0)})`}} /> : null;
		const xs = [320, 620, 915], c0 = cuando(/^tres$/);
		return (
			<>
				{limpia
					? Array.from({length: 12}, (_, i) => { const v = ((e * 1.5 + i * 13) % 80) / 80; return <Puff key={i} x={540 + (i % 2 ? 1 : -1) * (190 + (i % 4) * 28) + Math.sin(f / 9 + i) * 16} y={1660 - v * 520} r={(16 + (i % 5) * 7) * Math.min(1, v * 5)} op={Math.min(1, e / 10) * (1 - v)} />; })
					: xs.map((x, i) => { const s = desde(Math.min(c0, d0 + 20) + i * 7); return (
						<React.Fragment key={x}>
							<svg width={110} height={130} viewBox="0 0 100 118" style={{position: 'absolute', left: x - 55, top: 985 + Math.sin(f / 10 + i) * 8 - (1 - s) * 120, opacity: Math.min(1, s * 2), transform: `scale(${s})`, filter: 'drop-shadow(0 10px 16px rgba(120,10,50,0.25))'}}>
								<path d="M50 6 C70 38 92 56 92 76 A42 38 0 0 1 8 76 C8 56 30 38 50 6Z" fill="#7CC8F5" stroke="#FFFFFF" strokeWidth={6} />
								<text x={50} y={92} textAnchor="middle" fontFamily={FAM} fontWeight={800} fontSize={44} fill="#FFFFFF">{i + 1}</text>
							</svg>
						</React.Fragment>
					); })}
				{(fr.etiquetas ?? []).map((t, i) => <Pill key={t} x={limpia ? 540 : [310, 590, 880][i]!} y={1745} e={ent(6 + i * 5)} t={t} tam={limpia ? 40 : 34} relleno={limpia} />)}
				{chip}
			</>
		);
	}
	if (fr.escena === 'dormir') {
		// Noche: la caja queda en el buró y alguien duerme tapada; la cobija respira.
		const q = ent(0), resp = Math.sin(f / 14) * 7;
		if (!frente)
			return (
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					<g transform={`translate(0 ${(1 - q) * 260})`}>
						<rect x={70} y={1540} width={310} height={34} rx={14} fill="#FFFFFF" /><rect x={95} y={1570} width={260} height={180} rx={16} fill="#FFB8C9" stroke="#FFFFFF" strokeWidth={7} /><rect x={195} y={1645} width={60} height={16} rx={8} fill={ROSA} />
					</g>
				</svg>
			);
		return (
			<>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
					<g transform={`translate(0 ${(1 - q) * 300})`} strokeLinejoin="round">
						<rect x={1000} y={1270} width={46} height={480} rx={20} fill={ROSA} stroke="#FFFFFF" strokeWidth={7} />
						<rect x={430} y={1640} width={600} height={90} rx={24} fill="#FFFFFF" />
						<rect x={770} y={1500} width={235} height={140} rx={56} fill="#FFFFFF" stroke="#FFB8C9" strokeWidth={7} />
						<path d={`M815 1590 C790 1480 850 1430 915 1436 C985 1442 1000 1510 985 1600Z`} fill="#8A3A1E" />
						<ellipse cx={862} cy={1545} rx={62} ry={66} fill="#F8CDB4" />
						<path d="M826 1500 C850 1462 900 1462 930 1500 C905 1490 860 1490 826 1500Z" fill="#8A3A1E" />
						<path d="M822 1548 q12 12 24 0 M868 1548 q12 12 24 0" fill="none" stroke="#5A1745" strokeWidth={6} strokeLinecap="round" /><path d="M846 1580 q11 9 22 0" fill="none" stroke={ROSA} strokeWidth={6} strokeLinecap="round" />
						<path d={`M430 1690 V${1600 - resp} C470 ${1500 - resp} 600 ${1490 - resp} 690 ${1540 - resp} C740 1565 800 1590 850 1612 V1690Z`} fill="#FF7FA6" stroke="#FFFFFF" strokeWidth={8} />
						<path d={`M500 ${1585 - resp} q40 -30 90 -30 M480 1640 q120 -34 260 -10`} fill="none" stroke="#FFD2DF" strokeWidth={7} strokeLinecap="round" />
						<rect x={440} y={1725} width={26} height={40} rx={8} fill={ROSA} /><rect x={960} y={1725} width={26} height={40} rx={8} fill={ROSA} />
					</g>
					{[0, 1, 2].map((i) => { const v = ((e + i * 18) % 54) / 54; return <text key={i} x={820 - v * 90 + Math.sin(v * 7) * 20} y={1420 - v * 270} fontFamily={FAM} fontWeight={800} fontSize={50 + v * 50} fill="#FFFFFF" opacity={Math.min(1, e / 8) * Math.sin(v * Math.PI)}>z</text>; })}
				</svg>
				{chip}
			</>
		);
	}
	if (fr.escena === 'mano' || fr.escena === 'deslizar') {
		// Gel en la palma: primero cae la gota; después dos dedos lo deslizan y queda una capa brillante.
		if (!frente) return null;
		const pasa = fr.escena === 'deslizar', m = pasa ? 1 : ent(0), cae = va(8, 18) ** 2, pl = spring({frame: e - 18, fps, config: {damping: 8, stiffness: 150, mass: 0.6}});
		const vai = Math.sin(e / 5.5), ancho = pasa ? 46 + 34 * va(0, 16) : 34 * Math.max(0, pl), GEL = '#B9ADEA';
		return (
			<>
				<svg width={620} height={620} viewBox="0 0 210 210" style={{position: 'absolute', left: 450, top: 1095, overflow: 'visible', transform: `translateY(${(1 - m) * 300}px) rotate(-4deg)`, opacity: Math.min(1, m * 2), filter: 'drop-shadow(0 18px 26px rgba(120,10,50,0.25))'}}>
					<g fill="#FFFFFF" stroke={ROSA} strokeWidth={4} strokeLinejoin="round">
						<rect x={50} y={30} width={26} height={96} rx={13} transform="rotate(-10 63 126)" />
						<rect x={78} y={10} width={27} height={110} rx={13.5} transform="rotate(-3 91 120)" />
						<rect x={107} y={10} width={27} height={110} rx={13.5} transform="rotate(4 120 120)" />
						<rect x={135} y={34} width={25} height={92} rx={12.5} transform="rotate(12 147 126)" />
						<rect x={44} y={92} width={28} height={88} rx={14} transform="rotate(-42 58 176)" />
						<path d="M54 106 H156 V150 C156 176 142 186 136 192 V210 H76 V192 C62 184 54 172 54 150Z" />
					</g>
					<path d="M57 98 H153 V160 H70 L57 140Z" fill="#FFFFFF" />
					{ancho > 1 ? (
						<g>
							<ellipse cx={106} cy={140} rx={ancho * 0.6} ry={pasa ? 22 : ancho * 0.5} fill={GEL} stroke="#8E7FD0" strokeWidth={2.5} />
							<path d={`M${106 - ancho * 0.36} 134 q${ancho * 0.2} -10 ${ancho * 0.45} -8`} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
						</g>
					) : null}
					{pasa ? (
						<g transform={`translate(${106 + vai * 30} ${146 + (1 - va(0, 8)) * 60})`} fill="#FFE3EA" stroke={ROSA} strokeWidth={4}>
							<rect x={-22} y={-14} width={22} height={100} rx={11} transform="rotate(-14)" />
							<rect x={0} y={-16} width={22} height={100} rx={11} transform="rotate(-14)" />
						</g>
					) : null}
					{pasa ? [0, 1, 2, 3].map((i) => { const b = Math.max(0, Math.sin(e / 5 + i * 1.7)); return <path key={i} transform={`translate(${[38, 172, 168, 60][i]} ${[110, 96, 168, 60][i]}) scale(${b * 0.9})`} d="M0 -14 L4 -4 L14 0 L4 4 L0 14 L-4 4 L-14 0 L-4 -4Z" fill="#FFFFFF" />; }) : null}
				</svg>
				{!pasa && cae < 1 && e > 6 ? <Gota x={760} y={1060 + 420 * cae} w={110} nivel={1} f={f} id="gota-mano" color={GEL} /> : null}
				{chip}
			</>
		);
	}
	if (fr.escena === 'dura') {
		// El reloj avanza y la gota sigue llena.
		if (!frente) return null;
		const q = ent(0), giro = va(0, 50) * 720, C = 2 * Math.PI * 88;
		return (
			<>
				<svg width={440} height={440} viewBox="-110 -110 220 220" style={{position: 'absolute', left: 540, top: 1030, transform: `scale(${q})`, overflow: 'visible', filter: 'drop-shadow(0 18px 26px rgba(120,10,50,0.25))'}}>
					<circle r={100} fill="#FFFFFF" />
					<circle r={88} fill="none" stroke="#FFD2DF" strokeWidth={12} />
					<circle r={88} fill="none" stroke={ROSA} strokeWidth={12} strokeLinecap="round" strokeDasharray={`${C * va(0, 50)} ${C}`} transform="rotate(-90)" />
					{Array.from({length: 12}, (_, i) => <rect key={i} x={-2.5} y={-74} width={5} height={i % 3 ? 7 : 13} rx={2.5} fill={ROSA} transform={`rotate(${i * 30})`} />)}
					<rect x={-4} y={-58} width={8} height={62} rx={4} fill={ROSA} transform={`rotate(${giro})`} />
					<rect x={-5} y={-40} width={10} height={44} rx={5} fill="#5A1745" transform={`rotate(${giro / 12 + 60})`} />
					<circle r={9} fill="#5A1745" />
				</svg>
				{(fr.etiquetas ?? []).map((t, i) => <Pill key={t} x={760} y={1560 + i * 105} e={ent(8 + i * 8)} t={t} tam={46} punto />)}
				{chip}
			</>
		);
	}
	if (fr.escena === 'unavez') {
		// Una aplicación con palomita; las demás se tachan.
		if (!frente) return null;
		const c = cuando(/^reaplicar/), xs = [230, 540, 850];
		return (
			<>
				{xs.map((x, i) => { const s = ent(i * 4), z = i ? va(c + i * 4 - 4, c + i * 4 + 4, f) : desde(d0 + 10); return (
					<React.Fragment key={x}>
						<Gota x={x} y={1590} w={190} nivel={i ? 0 : va(2, 20)} f={f} op={(i ? 0.55 : 1) * Math.min(1, s)} id={`vez${i}`} color="#B9ADEA" />
						<svg width={110} height={110} viewBox="0 0 46 46" style={{position: 'absolute', left: x + 25, top: 1625, overflow: 'visible', transform: `scale(${z})`}}>
							<circle cx={23} cy={23} r={20} fill={i ? '#5A1745' : ROSA} stroke="#FFFFFF" strokeWidth={4} />
							<path d={i ? 'M15 15 L31 31 M31 15 L15 31' : 'M13 24 L20 31 L33 16'} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
						</svg>
					</React.Fragment>
				); })}
				{chip}
			</>
		);
	}
	if (fr.escena === 'ingredientes') {
		// Aloe, manzanilla y cranberry en círculos; el que se nombra salta y gotea hacia el paquete.
		if (!frente) return null;
		const ya = fr.etiquetas ?? [], xs = [215, 540, 865], y = 1090, r = 128;
		const dibujo = (i: number) =>
			i === 0 ? (
				<g stroke="#2E8B57" strokeWidth={4} strokeLinejoin="round">
					{[-58, 58, -32, 32, 0].map((a, k) => <path key={a} d="M-13 0 C-16 -40 -8 -82 0 -104 C8 -82 16 -40 13 0Z" fill={k < 2 ? '#4FB477' : k < 4 ? '#66C78C' : '#86DBA4'} transform={`translate(0 62) rotate(${a + Math.sin(f / 11 + k) * 3})`} />)}
				</g>
			) : i === 1 ? (
				<g transform={`rotate(${f * 0.8})`}>
					{Array.from({length: 12}, (_, k) => <ellipse key={k} cx={0} cy={-52} rx={14} ry={32} fill="#FFFFFF" stroke="#F3C6D3" strokeWidth={4} transform={`rotate(${k * 30})`} />)}
					<circle r={28} fill="#FFC24D" stroke="#F0A52B" strokeWidth={4} />
				</g>
			) : (
				<g stroke="#A3123F" strokeWidth={4}>
					<path d="M-34 -30 Q-10 -74 10 -78 Q30 -60 36 -24" fill="none" stroke="#2E8B57" strokeWidth={6} />
					<path d="M8 -78 C34 -100 62 -84 66 -62 C42 -52 18 -58 8 -78Z" fill="#66C78C" stroke="#2E8B57" />
					{[[-34, 2, 36], [38, 8, 34], [2, 44, 36]].map(([a, b, c], k) => <g key={k}><circle cx={a} cy={b} r={c! * (1 + 0.03 * Math.sin(f / 7 + k))} fill="#D22147" /><circle cx={a! - 11} cy={b! - 12} r={8} fill="#FFFFFF" opacity={0.75} stroke="none" /></g>)}
				</g>
			);
		return (
			<>
				{xs.map((x, i) => {
					const nueva = i === ya.length - 1, s = nueva ? ent(0) : i < ya.length ? 1 : 0;
					if (i >= ya.length) return <div key={x} style={{position: 'absolute', left: x - 60, top: y - 60, width: 120, height: 120, borderRadius: 60, background: 'rgba(255,255,255,0.45)', border: '5px dashed #FFFFFF', boxSizing: 'border-box'}} />;
					return (
						<React.Fragment key={x}>
							{nueva ? [0, 1, 2].map((k) => { const v = va(10 + k * 7, 26 + k * 7); return v > 0 && v < 1 ? <div key={k} style={{position: 'absolute', left: x + (540 + (x - 540) * 0.35 - x) * v - 14, top: y + 150 + 190 * v * v, width: 28, height: 28, borderRadius: '50% 50% 50% 0', transform: 'rotate(135deg)', background: ['#4FB477', '#FFC24D', '#D22147'][i]}} /> : null; }) : null}
							<div style={{position: 'absolute', left: x - r, top: y - r + Math.sin(f / 13 + i) * 6, width: 2 * r, height: 2 * r, borderRadius: '50%', background: i === 1 ? '#FFE3EC' : '#FFFFFF', border: `8px solid ${nueva ? ROSA : '#FFFFFF'}`, boxSizing: 'border-box', transform: `scale(${s})`, boxShadow: '0 12px 30px rgba(120,10,50,0.25)'}}>
								<svg width={2 * r - 16} height={2 * r - 16} viewBox="-112 -112 224 224">{dibujo(i)}</svg>
							</div>
							<Pill x={x} y={y + r + 28} e={s} t={ya[i]!} tam={38} relleno={nueva} />
						</React.Fragment>
					);
				})}
				{chip}
			</>
		);
	}
	if (fr.escena === 'bambu') {
		// El bambú crece, una flecha avanza y sale la toallita.
		if (!frente) return null;
		const c = cuando(/^bambu$/), tallos = [[170, 300, 0], [255, 390, 5], [335, 330, 10]], base = 1440, fl = va(c - 14, c, f), sale = desde(c - 2);
		return (
			<>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					{tallos.map(([x, h, t], i) => { const g = va(2 + t!, 40 + t!), n = 4, alto = (h! * g) / n; return (
						<g key={x} transform={`rotate(${Math.sin(f / 15 + i) * 1.6} ${x} ${base})`} stroke="#2E8B57" strokeWidth={5} strokeLinejoin="round">
							{Array.from({length: n}, (_, k) => <rect key={k} x={x! - 21} y={base - alto * (k + 1)} width={42} height={Math.max(0, alto - 5)} rx={9} fill={k % 2 ? '#86DBA4' : '#66C78C'} />)}
							{[1, 2, 3].map((k) => { const q = va(10 + t! + k * 8, 20 + t! + k * 8), l = (k + i) % 2 ? 1 : -1; return <path key={k} transform={`translate(${x! + l * 20} ${base - alto * k}) scale(${l * q} ${q})`} d="M0 0 C18 -34 52 -42 78 -34 C62 -8 32 8 0 0Z" fill="#4FB477" strokeWidth={4} />; })}
						</g>
					); })}
					<ellipse cx={252} cy={base + 4} rx={170} ry={20} fill="#FFFFFF" opacity={0.75} />
					<path d="M450 1230 H640" stroke="#FFFFFF" strokeWidth={26} strokeLinecap="round" opacity={ent(0)} />
					<path d={`M450 1230 H${450 + 190 * fl}`} stroke={ROSA} strokeWidth={14} strokeLinecap="round" opacity={fl > 0 ? 1 : 0} />
					<path d="M612 1188 L656 1230 L612 1272" fill="none" stroke={fl > 0.9 ? ROSA : '#FFFFFF'} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" opacity={ent(0)} />
				</svg>
				<div style={{position: 'absolute', left: 840 - 150, top: 1230 - 160, transform: `scale(${0.82 + 0.18 * sale}) rotate(${Math.sin(f / 12) * 4}deg)`, opacity: 0.55 + 0.45 * Math.min(1, sale)}}><Toallita w={300} f={f} /></div>
				<Pill x={252} y={1500} e={ent(8)} t="bambú" tam={44} relleno />
				<Pill x={840} y={1430} e={sale} t="toallita" tam={44} />
				{chip}
			</>
		);
	}
	if (fr.escena === 'germenes') {
		// Mismo camino que `direccion`: los gérmenes se quedan atrás; si intentan volver adelante, el paso se cierra.
		if (frente) return null;
		const y = 1040, xa = 200, xb = 880, reg = fr.etiquetas?.includes('regreso') ?? false, tope = reg ? va(2, 12) : 0, x0 = 560;
		const bl = desde(reg ? d0 + 10 : 1e6), rebote = reg && e > 12 ? Math.exp(-(e - 12) / 9) * Math.cos((e - 12) / 2.6) * 26 : 0;
		const q = reg ? 1 : desde(Math.min(cuando(/^germenes$/), d0 + 24));
		const bichos: [number, number, number, string][] = [[0, -6, 46, '#7BC67E'], [74, 34, 36, '#F2A33A'], [62, -62, 32, '#8E7FD0']];
		return (
			<>
				<svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
					<path d={`M${xa} ${y} H${xb}`} stroke="#FFFFFF" strokeWidth={26} strokeLinecap="round" />
					<path d={`M${xa} ${y} H${xb}`} stroke={ROSA} strokeWidth={14} strokeLinecap="round" opacity={reg ? 0.25 : 1} />
					<circle cx={xa} cy={y} r={34} fill={ROSA} stroke="#FFFFFF" strokeWidth={8} /><circle cx={xb} cy={y} r={34} fill={ROSA} stroke="#FFFFFF" strokeWidth={8} />
					{bichos.map(([dx, dy, r, c], i) => { const x = xb - 40 + dx - (xb - 40 - x0 - 60) * tope + rebote, yy = y + dy - 8 + Math.sin(f / 5 + i * 2) * 6; return (
						<g key={c} transform={`translate(${x} ${yy}) scale(${q}) rotate(${Math.sin(f / 6 + i) * 9})`}>
							{Array.from({length: 8}, (_, k) => <rect key={k} x={-5} y={-r - 13} width={10} height={20} rx={5} fill={c} transform={`rotate(${k * 45})`} />)}
							<circle r={r} fill={c} stroke="#FFFFFF" strokeWidth={5} />
							<circle cx={-r * 0.33} cy={-r * 0.12} r={r * 0.15} fill="#5A1745" /><circle cx={r * 0.33} cy={-r * 0.12} r={r * 0.15} fill="#5A1745" />
							<path d={`M${-r * 0.3} ${r * 0.42} Q0 ${r * 0.16} ${r * 0.3} ${r * 0.42}`} fill="none" stroke="#5A1745" strokeWidth={5} strokeLinecap="round" />
						</g>
					); })}
					{reg ? <g transform={`translate(${x0 - 70} ${y}) scale(${bl})`}><circle r={66} fill={ROSA} stroke="#FFFFFF" strokeWidth={9} /><path d="M-26 -26 L26 26 M26 -26 L-26 26" stroke="#FFFFFF" strokeWidth={15} strokeLinecap="round" /></g> : null}
				</svg>
				<Pill x={xa} y={y + 100} e={1} t="adelante" tam={46} /><Pill x={xb} y={y + 100} e={1} t="atrás" tam={46} />
				{chip}
			</>
		);
	}
	return null;
};
