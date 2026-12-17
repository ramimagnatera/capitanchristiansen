import { formatearFecha } from './formato';

/** Mensajes prellenados por origen (brief, sección 8). Los de cada curso y paquete viven en sus datos. */
export const mensajes = {
	header: 'Hola, quiero consultar por los cursos',
	cohorteAbierta: (fechaInicio: Date, modalidad: string) =>
		`Hola, quiero inscribirme en el curso que comienza el ${formatearFecha(fechaInicio)}, modalidad ${modalidad.toLowerCase()}`,
	sinCohorteAbierta: 'Hola, quiero que me avisen cuando abra el próximo curso',
} as const;

const numero = import.meta.env.PUBLIC_WHATSAPP;

if (!numero || !/^\d+$/.test(numero)) {
	throw new Error(
		'PUBLIC_WHATSAPP falta o no es válido. Debe ser solo dígitos (p. ej. 56944679294) y estar ' +
			'definido al compilar: en .env para desarrollo y en Build del proyecto de Cloudflare.',
	);
}

export function enlaceWhatsapp(mensaje: string): string {
	return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}
