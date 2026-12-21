import React, {useEffect, useRef, useState} from 'react';
import {staticFile, useCurrentFrame, useDelayRender} from 'remotion';
import {loadFont} from '@remotion/fonts';
import type {Edicion} from '../esquema/edicion';
import {BASE_ALTO, BASE_ANCHO} from '../estilo/fuentes';
import {disponerDosLetras, escalaTitular, LETRAS_TITULAR, type DisposicionDosLetras, type EstiloDosLetras} from '../estilo/titular-dos-letras';

/**
 * Titular de gancho de dos letras (valores y curva en src/estilo/titular-dos-letras.ts). Coordenadas base 1080×1920.
 * Frena el render hasta cargar y medir con las fuentes reales, como Titular.tsx.
 */

let carga: Promise<unknown> | null = null;
const cargar = (): Promise<unknown> =>
	(carga ??= Promise.all(Object.values(LETRAS_TITULAR).map((l) => loadFont({family: l.familiaCss, url: staticFile(l.ruta), display: 'block'}))));

const TEXTO: React.CSSProperties = {fontKerning: 'normal', fontSynthesis: 'none', whiteSpace: 'pre'};

export const TitularDosLetras: React.FC<{titular: NonNullable<Edicion['titular']>; estilo: EstiloDosLetras; x: number; y: number}> = ({titular, estilo, x, y}) => {
	const cuadro = useCurrentFrame();
	const {delayRender, continueRender, cancelRender} = useDelayRender();
	const [espera] = useState(() => delayRender('Titular de dos letras: cargar las fuentes y medir'));
	const [d, setD] = useState<DisposicionDosLetras | null>(null);
	const medidor = useRef<SVGTextElement>(null);
	const pos = {x: titular.caja?.x ?? x, y: titular.caja?.y ?? y, escala: titular.caja?.escala};
	const clave = JSON.stringify([titular.texto, estilo, pos]);

	useEffect(() => {
		let vivo = true;
		cargar()
			.then(() => {
				const el = medidor.current;
				if (!vivo || !el) return;
				const medir = (familia: string) => (texto: string, tamano: number) => {
					el.setAttribute('font-family', `"${familia}"`);
					el.setAttribute('font-size', String(tamano));
					el.textContent = texto;
					return el.getComputedTextLength();
				};
				const r = disponerDosLetras(titular.texto, estilo, pos, medir(LETRAS_TITULAR.uno.familiaCss), medir(LETRAS_TITULAR.dos.familiaCss));
				el.textContent = '';
				setD(r);
			})
			.catch((err) => cancelRender(err));
		return () => {
			vivo = false;
		};
		// La clave junta todo lo que cambia la medida.
	}, [clave]);
	useEffect(() => {
		if (d) continueRender(espera);
	}, [d, espera, continueRender]);
	useEffect(() => () => continueRender(espera), [espera, continueRender]);

	return (
		<svg
			data-titular-dos-letras
			width={BASE_ANCHO}
			height={BASE_ALTO}
			viewBox={`0 0 ${BASE_ANCHO} ${BASE_ALTO}`}
			style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none', transform: `scale(${escalaTitular(cuadro)})`, transformOrigin: `${pos.x}px ${pos.y}px`}}
		>
			<text ref={medidor} x={0} y={-2000} visibility="hidden" style={TEXTO} />
			{d ? (
				<>
					{d.uno ? (
						<text x={d.x} y={d.uno.base} textAnchor="middle" fontFamily={`"${LETRAS_TITULAR.uno.familiaCss}"`} fontSize={d.uno.tamano} fill={estilo.color_1} style={{...TEXTO, filter: `drop-shadow(0px 3px 2px ${estilo.color_sombra}) drop-shadow(0px 0px 7px ${estilo.color_sombra})`}}>
							{d.uno.texto}
						</text>
					) : null}
					<rect x={d.caja.x0} y={d.caja.y0} width={d.caja.x1 - d.caja.x0} height={d.caja.y1 - d.caja.y0} rx={estilo.radio * d.k} fill={estilo.color_caja} />
					<text x={d.x} y={d.dos.base} textAnchor="middle" fontFamily={`"${LETRAS_TITULAR.dos.familiaCss}"`} fontSize={d.dos.tamano} fill={estilo.color_2} style={TEXTO}>
						{d.dos.texto}
					</text>
				</>
			) : null}
		</svg>
	);
};
