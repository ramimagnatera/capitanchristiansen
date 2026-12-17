# Plan técnico · Entrega 2: administración, inscripción y pago

Base: [requerimientos.md](requerimientos.md). Este documento baja ese diseño a
decisiones concretas sobre el proyecto Astro que ya existe.

Última revisión: 23 de octubre de 2026.

---

## 1. Qué cambia en la arquitectura

**El sitio sigue siendo estático en todo lo que es contenido.** Home, fichas de
curso, la Escuela y contacto se siguen generando al compilar. Son rápidos y no
dependen de la base de datos para cargar.

**Lo que cambia en el tiempo se lee en vivo.** Las fechas y los cupos se
muestran con un *server island* de Astro (`server:defer`): la página llega
estática y el bloque de fechas se completa desde Supabase. Así un cupo vendido
se refleja sin volver a desplegar.

**Lo que escribe datos corre en el servidor.** Panel de administración,
formulario de inscripción y webhook de pago son rutas con
`export const prerender = false`, servidas por el Worker de Cloudflare.

Cambios de configuración:

- Agregar el adaptador `@astrojs/cloudflare`. `output` se queda en `static`;
  solo las rutas marcadas corren en el servidor.
- `wrangler.jsonc` pasa a tener `main` (el Worker que genera Astro) y un
  binding `ASSETS`. Se mantiene `html_handling: force-trailing-slash` y
  `trailingSlash: 'always'` en Astro.
- Secretos en Cloudflare: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`,
  `FLOW_API_KEY`, `FLOW_SECRET_KEY`, `RESEND_API_KEY`.

## 2. Dónde vive cada dato

| Dato | Dónde | Por qué |
| --- | --- | --- |
| Cursos: programa, requisitos, modalidades | Markdown en `src/content/cursos/` | Es contenido editorial, cambia poco y conviene versionarlo en git |
| Paquetes | Markdown en `src/content/paquetes/` | Igual que los cursos |
| Cursos programados (cohortes): fechas, modalidad, cupos, precio, estado | Supabase | Los crea el capitán desde el panel |
| Alumnos, inscripciones, pagos, lista de espera | Supabase | Datos personales; nunca en el repositorio |
| Contrato | Supabase, versionado | Cada inscripción guarda la versión exacta aceptada |

`src/lib/cursos.ts` ya es el único punto de acceso: `obtenerCohortes()` pasa a
leer de Supabase y las vistas no cambian. La colección `cohortes` en markdown
se elimina.

## 3. Modelo de datos

Tablas de [requerimientos.md §5](requerimientos.md), con dos ajustes:

- `curso_programado` agrega `modalidad` (slug de la modalidad del curso) y
  `paquete` opcional.
- `curso` no es tabla: el catálogo sigue en markdown. `curso_programado.curso`
  guarda el slug (`pdb`, `cdc`, `lancha`) y se valida contra el catálogo.

Seguridad: Row Level Security activado en todas las tablas. El sitio público
solo puede leer `curso_programado` abiertos y un conteo de cupos. Todo lo
demás pasa por el servidor con la clave de servicio, o por un administrador
autenticado.

## 4. Panel de administración

Ruta `/admin/`, con inicio de sesión de Supabase Auth (correo y contraseña, o
enlace mágico). Dos o tres cuentas, sin roles.

| Pantalla | Qué hace |
| --- | --- |
| Cursos programados | Lista por fecha. Crear: curso, modalidad, fechas, cupos, precio. Abrir y cerrar inscripciones |
| Detalle de un curso | Inscritos con su estado de pago, cupos usados y disponibles |
| Registrar pago manual | Marcar una transferencia recibida y confirmar el cupo |
| Alumnos | Todas las personas, buscables por nombre o RUT, con sus cursos |
| Lista de espera | Interesados por curso, para decidir cuándo abrir el siguiente |
| Nómina | Exportar CSV de un curso para la Autoridad Marítima |

Diseño: mismo sistema visual del sitio, en versión compacta. Tablas legibles
en celular, porque el capitán lo va a usar desde el teléfono.

## 5. Inscripción y pago

Flujo de [requerimientos.md §6](requerimientos.md). En el sitio:

1. En las fechas, «Inscribirme» lleva a `/inscripcion/[id]/`.
2. Formulario: datos del alumno, licencia previa declarada (para costero),
   contrato completo, casilla de aceptación y casilla separada de
   comunicaciones.
3. Al enviar: se crea o actualiza el alumno por RUT, se crea la inscripción
   `pendiente` y se reserva el cupo por 30 minutos, todo en una sola función
   de Postgres para que dos personas no tomen el último cupo.
4. Redirección a Flow. El webhook confirma el pago, la inscripción pasa a
   `pagada` y se envía el correo con el contrato aceptado.
5. Una tarea programada (Cron Trigger de Cloudflare) libera las reservas
   vencidas.

WhatsApp sigue disponible en todo el sitio para quien prefiera consultar.

## 6. Orden de trabajo

**2a · Panel y fechas en vivo (sin pago).** Supabase, inicio de sesión, cursos
programados, alumnos, lista de espera e inscripción manual. El capitán ya puede
publicar fechas sin tocar código, y el pago se cobra con links de Flow
generados a mano. Se puede publicar apenas esté.

**2b · Inscripción en línea.** Formulario, contrato versionado, reserva de cupo
e integración con Flow. Sale cuando el comercio en Flow esté aprobado.

**2c · Correos y campañas.** Correos transaccionales con Resend y, después,
avisos a egresados de bahía cuando abre un costero.

## 7. Qué se necesita de la Escuela para empezar

- Crear el proyecto en Supabase (plan gratuito, región São Paulo) y compartir
  el acceso.
- Iniciar la solicitud de comercio en Flow. Es la ruta crítica: puede tardar
  semanas y no depende del código.
- Los correos de quienes van a administrar.
- El texto del contrato vigente.
- Confirmar el dominio de correo para los envíos (`info@capitanchristiansen.cl`).
