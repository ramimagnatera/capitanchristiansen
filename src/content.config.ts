import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Un dato que todavía no está confirmado se escribe como marcador
 * `PENDIENTE_ALGO` en lugar de inventarlo. Las vistas lo muestran destacado
 * para que no pase inadvertido antes de publicar.
 */
const marcadorPendiente = z.string().regex(/^PENDIENTE_[A-Z0-9_]+$/);
const oPendiente = <T extends z.ZodType>(tipo: T) => z.union([tipo, marcadorPendiente]);

/** Un módulo agrupa varios contenidos dentro de una unidad. */
const modulo = z.object({
	modulo: z.string(),
	contenidos: z.array(z.string()).min(1),
});

const unidad = z.object({
	numero: z.number().int().positive(),
	titulo: z.string(),
	contenidos: z.array(z.union([z.string(), modulo])).min(1),
});

/** Modalidad de práctica. Es un atributo de la cohorte, no un producto aparte. */
const modalidad = z.object({
	slug: z.string(),
	nombre: z.string(),
	/** Qué práctica se hace en esta modalidad. */
	practica: z.string().optional(),
	descripcion: z.string().optional(),
	/** Qué incluye, cuando aplica (p. ej. alojamiento en la travesía). */
	incluye: oPendiente(z.string()).optional(),
});

const cursos = defineCollection({
	loader: glob({ pattern: '*.md', base: './src/content/cursos' }),
	schema: z.object({
		nombre: z.string(),
		slug: z.string(),
		sigla: z.string().optional(),
		/** Monto entero, sin puntos. Es el mismo en todas las modalidades. */
		precio: z.number().int().positive(),
		moneda: z.literal('CLP').default('CLP'),
		sesionesTeoricas: z
			.object({
				cantidad: z.number().int().positive(),
				/** Cómo se dicta, en una frase. */
				modalidad: z.string(),
			})
			.optional(),
		/** Cómo se reparte la teoría, en una frase. */
		estructuraTeorica: z.string(),
		/** Sesión final de repaso antes del examen. */
		sesionRepaso: z.object({
			titulo: z.string(),
			descripcion: z.string(),
		}),
		/** Etapas del curso, para cursos sin sesiones semanales (Lancha). */
		etapas: z.array(z.object({ etapa: z.string(), detalle: z.string() })).default([]),
		/** El orden es el de presentación en la ficha. */
		modalidades: z.array(modalidad).min(1),
		cuposMaximos: z.number().int().positive(),
		/** null cuando no se exige licencia previa. */
		requisitoPrevio: z.string().nullable().optional(),
		edadMinima: z.number().int().positive().optional(),
		queHabilita: z.string(),
		dirigidoA: z.string().optional(),
		descripcionCorta: z.string(),
		/** Requisitos de ingreso tal como se muestran. Admite un marcador PENDIENTE_*. */
		requisitos: z.array(oPendiente(z.string())).default([]),
		embarcacion: z.string().optional(),
		lugarEmbarque: z.string().optional(),
		material: z.string().optional(),
		/** Requisito de asistencia para que la Escuela inscriba al alumno en la nómina del examen. */
		asistenciaMinima: oPendiente(z.string()),
		/** Precisión sobre cómo se rinde el examen de este curso, cuando la hay. */
		notaExamen: z.string().optional(),
		/** Programa por unidades. Vacío cuando todavía no existe. */
		unidades: z.array(unidad).default([]),
		/** Temas generales, solo cuando el programa por unidades aún no existe. */
		temas: z.array(z.string()).default([]),
		/** false muestra la nota de que el programa completo se entrega al consultar. */
		programaCompleto: z.boolean(),
		/** Mensaje prellenado de WhatsApp desde la ficha del curso. */
		mensajeWhatsapp: z.string(),
		/** Title y meta description propios de la ficha. */
		seo: z.object({ titulo: z.string(), descripcion: z.string() }),
		orden: z.number().int(),
		activo: z.boolean().default(true),
	}),
});

const cohortes = defineCollection({
	loader: glob({ pattern: '*.md', base: './src/content/cohortes' }),
	schema: z
		.object({
			curso: reference('cursos'),
			/** slug de una de las modalidades del curso. Se valida al leer. */
			modalidad: z.string(),
			fechaInicio: z.coerce.date(),
			fechaTermino: z.coerce.date().optional(),
			cuposTotales: z.number().int().positive(),
			cuposDisponibles: z.number().int().min(0),
			/** Precio de esta cohorte; puede diferir del precio de lista del curso. */
			precio: z.number().int().positive(),
			estado: z.enum(['abierto', 'cerrado', 'proximamente']),
			orden: z.number().int().default(0),
			/** true no publica la cohorte. Lo usa la plantilla _plantilla.md. */
			borrador: z.boolean().default(false),
		})
		.refine((c) => c.cuposDisponibles <= c.cuposTotales, {
			message: 'cuposDisponibles no puede superar cuposTotales',
		})
		.refine((c) => !c.fechaTermino || c.fechaTermino >= c.fechaInicio, {
			message: 'fechaTermino no puede ser anterior a fechaInicio',
		}),
});

const paquetes = defineCollection({
	loader: glob({ pattern: '*.md', base: './src/content/paquetes' }),
	schema: z
		.object({
			nombre: z.string(),
			slug: z.string(),
			descripcion: z.string(),
			/** En el orden en que se cursan. */
			cursos: z.array(reference('cursos')).min(2),
			/**
			 * Monto entero, o un marcador PENDIENTE_* mientras el precio esté en
			 * revisión. Con marcador, la tarjeta no publica ningún monto e invita a
			 * consultar por WhatsApp.
			 */
			precio: oPendiente(z.number().int().positive()),
			/** Cuánto del precio del paquete corresponde a cada curso. Solo con precio confirmado. */
			desglose: z
				.array(z.object({ curso: reference('cursos'), precio: z.number().int().positive() }))
				.default([]),
			condiciones: z.array(oPendiente(z.string())).default([]),
			mensajeWhatsapp: z.string(),
			orden: z.number().int(),
			activo: z.boolean().default(true),
		})
		.refine(
			(p) =>
				p.desglose.length === 0 ||
				(typeof p.precio === 'number' && p.desglose.reduce((s, d) => s + d.precio, 0) === p.precio),
			{ message: 'El desglose debe sumar el precio del paquete, y solo se admite con precio confirmado' },
		),
});

export const collections = { cursos, cohortes, paquetes };
