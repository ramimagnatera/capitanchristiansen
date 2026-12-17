import { getCollection, type CollectionEntry } from 'astro:content';

/**
 * Único punto de acceso a cursos, cohortes y paquetes. Las vistas no llaman a
 * getCollection directamente: en la entrega 2 basta con cambiar este archivo
 * para leer desde la base de datos.
 */

export type Curso = CollectionEntry<'cursos'>['data'];
export type Modalidad = Curso['modalidades'][number];
export type Cohorte = Omit<CollectionEntry<'cohortes'>['data'], 'modalidad'> & {
	cursoSlug: string;
	modalidad: Modalidad;
};
export type Paquete = Omit<CollectionEntry<'paquetes'>['data'], 'cursos' | 'desglose'> & {
	cursos: Curso[];
	desglose: { curso: Curso; precio: number }[];
};

export async function obtenerCursos(): Promise<Curso[]> {
	const entradas = await getCollection('cursos', ({ data }) => data.activo);
	for (const { id, data } of entradas) {
		if (id !== data.slug) throw new Error(`El curso ${id}.md declara slug "${data.slug}"; deben coincidir.`);
	}
	return entradas.map((e) => e.data).sort((a, b) => a.orden - b.orden);
}

async function cursosPorSlug(): Promise<Map<string, Curso>> {
	return new Map((await obtenerCursos()).map((c) => [c.slug, c]));
}

/** Cohortes que se muestran: con fecha de inicio desde hoy (al compilar), en cualquier estado. */
export async function obtenerCohortes(cursoSlug?: string): Promise<Cohorte[]> {
	const hoy = new Date();
	hoy.setUTCHours(0, 0, 0, 0);
	const cursos = await cursosPorSlug();
	const entradas = await getCollection('cohortes', ({ data }) => !data.borrador);
	return entradas
		.map(({ id, data }) => {
			const curso = cursos.get(data.curso.id);
			if (!curso) throw new Error(`La cohorte ${id} apunta a un curso inexistente o inactivo: "${data.curso.id}".`);
			const modalidad = curso.modalidades.find((m) => m.slug === data.modalidad);
			if (!modalidad) {
				const validas = curso.modalidades.map((m) => m.slug).join(', ');
				throw new Error(`La cohorte ${id} usa la modalidad "${data.modalidad}"; para ${curso.slug} son: ${validas}.`);
			}
			return { ...data, cursoSlug: curso.slug, modalidad };
		})
		.filter((c) => c.fechaInicio >= hoy)
		.filter((c) => !cursoSlug || c.cursoSlug === cursoSlug)
		.sort((a, b) => a.fechaInicio.getTime() - b.fechaInicio.getTime() || a.orden - b.orden);
}

/** Paquetes activos que incluyen el curso indicado, o todos. */
export async function obtenerPaquetes(cursoSlug?: string): Promise<Paquete[]> {
	const cursos = await cursosPorSlug();
	const resolver = (slug: string) => {
		const curso = cursos.get(slug);
		if (!curso) throw new Error(`Un paquete apunta a un curso inexistente o inactivo: "${slug}".`);
		return curso;
	};
	const entradas = await getCollection('paquetes', ({ data }) => data.activo);
	return entradas
		.map(({ data }) => ({
			...data,
			cursos: data.cursos.map((c) => resolver(c.id)),
			desglose: data.desglose.map((d) => ({ curso: resolver(d.curso.id), precio: d.precio })),
		}))
		.filter((p) => !cursoSlug || p.cursos.some((c) => c.slug === cursoSlug))
		.sort((a, b) => a.orden - b.orden);
}

/** Una cohorte admite inscripción solo si está abierta y le quedan cupos. */
export function admiteInscripcion(c: Cohorte): boolean {
	return c.estado === 'abierto' && c.cuposDisponibles > 0;
}

/** Total de puntos del programa, contando los de cada módulo. */
export function totalContenidos(curso: Curso): number {
	return curso.unidades.reduce(
		(total, u) => total + u.contenidos.reduce((n, c) => n + (typeof c === 'string' ? 1 : c.contenidos.length), 0),
		0,
	);
}
