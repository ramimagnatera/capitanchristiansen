# Escuela Náutica Capitán Christiansen

Sitio web de la Escuela Náutica Capitán Christiansen, entidad de capacitación
náutica deportiva autorizada por la Autoridad Marítima, en Valparaíso, Chile.

La especificación completa del contenido está en **BRIEF-SITIO-ESCUELA.md**.
Léelo antes de trabajar en contenido, estructura o diseño.

## Estado actual

Entrega 1: sitio vitrina. Sin inscripción en línea, sin pagos, sin base de
datos, sin cuentas. Todo eso llega en la entrega 2 y el sitio debe quedar
preparado para recibirlo.

Entrega 2 (administración, inscripción y pago con Flow sobre Supabase):
el diseño está en `docs/requerimientos.md` y el plan técnico en
`docs/plan-entrega-2.md`. Léelos antes de tocar datos de alumnos, cupos o pagos.

## Stack

- Astro, sitio estático. Requiere Node 22.23.4 o superior
- TypeScript estricto
- CSS plano con variables, sin framework de estilos
- Despliegue en Cloudflare Workers con assets estáticos
- Sin dependencias innecesarias

## Configuración crítica

Astro y Cloudflare tienen que coincidir en el manejo de la barra final, o el
sitio entra en un bucle de redirecciones al desplegarse.

En `astro.config.mjs`:

```js
trailingSlash: 'always',
build: { format: 'directory' }
```

En `wrangler.jsonc`:

```json
"assets": {
  "directory": "./dist",
  "html_handling": "force-trailing-slash",
  "not_found_handling": "404-page"
}
```

## Variables de entorno

`PUBLIC_WHATSAPP` con el número sin signos ni espacios. Va en `.env` para
desarrollo y en la configuración de **Build** del proyecto de Cloudflare para
producción. No basta con tenerla en `.env`: Astro la necesita al compilar.

## Estructura

```
src/content/cursos/      Un .md por curso: pdb, cdc, lancha
src/content/cohortes/    Un .md por curso programado con fecha y modalidad
src/content/paquetes/    Un .md por paquete que combina cursos: ruta-pdb-cdc
src/components/
src/layouts/
src/pages/               index, cursos, cursos/[slug], escuela, contacto
public/img/
```

Los cursos, las cohortes y los paquetes viven como datos estructurados, nunca como texto
dentro de las páginas. En la entrega 2 esa misma forma se alimenta desde la
base de datos sin rehacer las vistas.

## Identidad visual

Definida en la sección 7 del brief. Tokens en `src/styles/global.css`; logo en
`src/components/Logo.astro` (el sello en cabecera y pie; el símbolo en el
favicon). Paleta del brief: azul profundo #0F2C44 (predomina), azul logo
#1B5085, crema #F2EEDC, café dorado #6B5312, gris #5A5A5A. Portadas azules con
fondo de carta náutica, luego blanco y crema. El acento es `--acento`: café
dorado sobre fondo claro y crema sobre azul (el café no da contraste sobre
azul). Sin naranja, sin degradados, sin sombras. Fraunces en títulos, IBM Plex
Sans en el cuerpo.
El programa de cada curso se muestra en desplegables por unidad.

## Reglas de contenido

- Español de Chile en todo el texto visible.
- Precios con punto de miles: `$280.000`.
- No inventar datos: fechas, aranceles, duraciones ni contenidos de unidades.
- No publicar correo (dominio sin confirmar), ni el precio de la ruta PDB + CDC
  (en revisión), ni un monto para el arancel del examen: lo fija la Autoridad
  Marítima y lo paga el alumno directamente.
  Donde falte algo, dejar un marcador `PENDIENTE_*` y avisarlo al terminar.
- No prometer la aprobación del examen. La Escuela prepara y presenta; aprobar
  depende del alumno y de la Autoridad Marítima.
- Nada de lenguaje de academia genérica: evitar «formación de excelencia»,
  «tu sueño de navegar», «conviértete en capitán».
- Esta marca es distinta de Naveguemos, la empresa de turismo de la misma
  familia. No mezclar contenidos. Solo se permite un enlace discreto a
  naveguemos.cl para quien busque paseos.

## Prioridades

1. Que el programa del curso se lea cómodo. Son siete unidades con muchos
   puntos cada una y es el contenido más importante del sitio.
2. Rápido en móvil.
3. SEO local: «licencia náutica Valparaíso», «curso patrón de bahía»,
   «capitán deportivo costero Chile».
4. Cada página con su propio title y meta description.

## Comandos

```
npm run dev        desarrollo
npm run build      compila a ./dist
npm run preview    sirve ./dist como lo hará Cloudflare
npm run check      verifica tipos con astro check
```
