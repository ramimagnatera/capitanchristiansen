/** Datos institucionales. Fuente: BRIEF-SITIO-ESCUELA.md, secciones 1, 5 y 6. */

export const escuela = {
	nombre: 'Escuela Náutica Capitán Christiansen',
	nombreCorto: 'Capitán Christiansen',
	dominio: 'capitanchristiansen.cl',
	ciudad: 'Valparaíso',
	// Sin correo publicado: el dominio del correo está sin confirmar. Solo WhatsApp.
	whatsappVisible: '+56 9 4467 9294',
	instagram: { usuario: '@capchristiansen', url: 'https://www.instagram.com/capchristiansen/' },
	instructor: { nombre: 'Hernán Magnatera', cargo: 'Capitán de Alta Mar' },
	naveguemos: 'https://naveguemos.cl/',
} as const;

/** Elementos comunes a todos los cursos. */
export const comunes = {
	metodologia:
		'Curso híbrido: la teoría se imparte en línea y la práctica se realiza a bordo. La modalidad de práctica la define la Escuela para cada cohorte y se publica junto a la fecha. Las fechas de las prácticas se acuerdan con el grupo durante el curso, según las condiciones del mar y la autorización de la Autoridad Marítima.',
	evaluacion:
		'Cada unidad cierra con una evaluación en línea que permite al alumno medir su preparación antes del examen oficial.',
	nomina:
		'Con eso la Escuela inscribe al alumno en la nómina oficial que presenta ante la Autoridad Marítima.',
	examen:
		'Se rinde ante la Autoridad Marítima en su plataforma oficial, con Clave Única. La aprobación y la emisión de la licencia dependen de la Autoridad Marítima.',
	arancelExamen:
		'El examen se rinde ante la Autoridad Marítima con Clave Única. El arancel lo fija la Autoridad Marítima y lo paga el alumno directamente.',
} as const;
