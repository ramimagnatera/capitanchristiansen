import type { APIRoute } from 'astro';
import { obtenerCursos } from '../lib/cursos';

export const GET: APIRoute = async ({ site }) => {
	const cursos = await obtenerCursos();
	const rutas = ['/', '/cursos/', ...cursos.map((c) => `/cursos/${c.slug}/`), '/escuela/', '/contacto/'];
	const urls = rutas.map((r) => `\t<url><loc>${new URL(r, site).href}</loc></url>`).join('\n');
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
		{ headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
	);
};
