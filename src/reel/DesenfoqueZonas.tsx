import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {Edicion} from '../esquema/edicion';
import {BASE_ANCHO} from '../estilo/fuentes';
import {cajaZona} from '../estilo/sensible';

/** Orilla suave (px base) que crece hacia AFUERA: dentro de la caja el desenfoque va siempre completo. */
const ORILLA = 18;

/**
 * Tapa con desenfoque las zonas sensibles de la toma base (edicion.desenfoques). Va DENTRO de ConZoom, pegada al video,
 * para que siga a los zooms; los textos van encima y quedan nítidos. Usa el cuadro absoluto (fuera de toda Sequence).
 */
export const DesenfoqueZonas: React.FC<{zonas: Edicion['desenfoques']}> = ({zonas = []}) => {
	const cuadro = useCurrentFrame();
	const u = useVideoConfig().width / BASE_ANCHO;
	const lado = (hacia: string) => `linear-gradient(${hacia}, transparent 0, black ${ORILLA * u}px, black calc(100% - ${ORILLA * u}px), transparent 100%)`;
	const mascara = `${lado('to right')}, ${lado('to bottom')}`;
	return (
		<>
			{zonas.map((z) => {
				const c = cajaZona(cuadro, z);
				if (!c) return null;
				const filtro = `blur(${z.radio * u}px)`;
				return (
					<div
						key={z.id}
						data-desenfoque-zona={z.id}
						style={{position: 'absolute', left: (c.x - c.w / 2 - ORILLA) * u, top: (c.y - c.h / 2 - ORILLA) * u, width: (c.w + 2 * ORILLA) * u, height: (c.h + 2 * ORILLA) * u, backdropFilter: filtro, WebkitBackdropFilter: filtro, maskImage: mascara, WebkitMaskImage: mascara, maskComposite: 'intersect', WebkitMaskComposite: 'source-in'}}
					/>
				);
			})}
		</>
	);
};
