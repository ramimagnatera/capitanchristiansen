/** `280000` → `$280.000` */
export function formatearPrecio(monto: number): string {
	return '$' + String(Math.round(monto)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Las fechas de las cohortes se escriben como AAAA-MM-DD y se leen a medianoche
 * UTC; se formatean en UTC para que no se corran un día.
 */
const fechaLarga = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const fechaConAnio = new Intl.DateTimeFormat('es-CL', {
	day: 'numeric',
	month: 'long',
	year: 'numeric',
	timeZone: 'UTC',
});

/** `2026-10-26` → `26 de octubre` */
export function formatearFecha(fecha: Date, conAnio = false): string {
	return (conAnio ? fechaConAnio : fechaLarga).format(fecha);
}

export function fechaIso(fecha: Date): string {
	return fecha.toISOString().slice(0, 10);
}

export function esPendiente(valor: unknown): valor is `PENDIENTE_${string}` {
	return typeof valor === 'string' && valor.startsWith('PENDIENTE_');
}

/** `3` → `3 horas`; deja pasar los marcadores PENDIENTE_* tal cual. */
export function horas(valor: number | string): string {
	if (typeof valor === 'string') return valor;
	return `${valor} ${valor === 1 ? 'hora' : 'horas'}`;
}
