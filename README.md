# Escuela Náutica Capitán Christiansen · capitanchristiansen.cl

Sitio informativo de la Escuela. Astro estático, desplegado en **Cloudflare
Workers con assets estáticos** (no Pages). Todas las consultas van a WhatsApp.

El contenido completo está especificado en `BRIEF-SITIO-ESCUELA.md`; las reglas
de trabajo, en `CLAUDE.md`.

## Requisitos

- Node 22.23.4 o superior.
- Un archivo `.env` en la raíz (no se sube al repositorio):

  ```
  PUBLIC_WHATSAPP=56944679294
  ```

## Comandos

| Comando           | Qué hace                                       |
| ----------------- | ---------------------------------------------- |
| `npm install`     | Instala dependencias                           |
| `npm run dev`     | Servidor de desarrollo en `localhost:4321`     |
| `npm run build`   | Compila el sitio a `./dist`                    |
| `npm run preview` | Sirve `./dist` para revisarlo antes de subirlo |
| `npm run check`   | Verifica tipos con `astro check`               |

## Despliegue en Cloudflare Workers

El proyecto es un Worker solo de assets: `wrangler.jsonc` apunta a `./dist` y
no tiene código de servidor.

1. En Cloudflare: **Workers & Pages → Create → Import a repository** y elegir
   este repositorio.
2. Configuración de build:
   - Build command: `npm run build`
   - Deploy command: `npx wrangler deploy`
   - Root directory: la raíz del repositorio
3. Variables, en **Settings → Build → Variables and secrets**:
   - `PUBLIC_WHATSAPP` = `56944679294`
   - `NODE_VERSION` = `22.23.4` o superior, si la imagen de build trae una
     versión anterior.
4. Dominio: **Settings → Domains & Routes** → agregar `capitanchristiansen.cl`
   y `www.capitanchristiansen.cl`.

Cada push a la rama de producción compila y despliega solo.

Para desplegar a mano desde un computador: `npm run build` y luego
`npx wrangler deploy`.

### ⚠️ PUBLIC_WHATSAPP va en Build, no en Runtime

Astro escribe el número dentro del HTML **al compilar**. Una variable definida
en *Settings → Variables and secrets* (Runtime) **no la ve el build**, y la
compilación falla con el mensaje «PUBLIC_WHATSAPP falta o no es válido».

Va en **Settings → Build → Variables and secrets**. Tenerla en `.env` sirve
solo para el computador local, porque `.env` no se sube al repositorio.

Si se cambia el número, hay que volver a desplegar para que se aplique.

### ⚠️ Barra final: no tocar sin cambiar los dos archivos

Astro y Cloudflare deben coincidir en cómo tratan la barra final de las URL.
Si no coinciden, el sitio entra en un **bucle de redirecciones en producción**
aunque funcione en local.

`astro.config.mjs`:

```js
trailingSlash: 'always',
build: { format: 'directory' },
```

`wrangler.jsonc`:

```jsonc
"assets": {
  "directory": "./dist",
  "html_handling": "force-trailing-slash",
  "not_found_handling": "404-page"
}
```

Los enlaces internos se escriben siempre con barra final: `/cursos/pdb/`.

### ⚠️ Límite de 25 MiB por archivo

Workers rechaza cualquier asset de más de 25 MiB y el despliegue falla. Los
videos y las imágenes pesadas se comprimen **antes** de ponerlos en `public/`.
Como referencia, una fotografía de portada no debería pasar de 300 KB en WebP o
AVIF, a 1600 px de ancho.

### ⚠️ Mayúsculas en nombres de archivo

Windows no distingue `Akun.jpg` de `akun.jpg`; Cloudflare sí. Una imagen que se
ve en local puede dar 404 en producción. Los nombres de archivo van **siempre
en minúsculas, sin espacios ni tildes**: `velero-akun-bahia.webp`.

## Editar contenido

Todo el contenido de cursos vive como datos en `src/content/`, no dentro de las
páginas:

| Carpeta                 | Qué contiene                                                 |
| ----------------------- | ------------------------------------------------------------ |
| `src/content/cursos/`   | Un `.md` por curso: `pdb`, `cdc`, `lancha`. Precio, requisitos, modalidades y programa por unidades |
| `src/content/cohortes/` | Un `.md` por curso programado, con fecha, modalidad y cupos  |
| `src/content/paquetes/` | La ruta PDB + CDC                                            |

Datos institucionales (WhatsApp visible, Instagram, instructor) en
`src/lib/escuela.ts`. Mensajes prellenados de WhatsApp en `src/lib/whatsapp.ts`
y en el campo `mensajeWhatsapp` de cada curso y paquete.

### Publicar un curso con fecha

1. Copiar `src/content/cohortes/_plantilla.md` con un nombre como
   `cdc-2027-01-15.md`.
2. Completar `curso`, `modalidad`, `fechaInicio`, cupos, `precio` y `estado`
   (las opciones están explicadas en la plantilla) y **borrar la línea
   `borrador: true`**.
3. Hacer commit y push. Al desplegarse aparece en el inicio, en `/cursos/` y en
   la ficha del curso.

Para actualizar los cupos, editar `cuposDisponibles` y volver a desplegar. Las
cohortes con fecha de inicio pasada se ocultan solas en el siguiente
despliegue.

### Datos sin confirmar: marcadores `PENDIENTE_*`

Cuando falta un dato no se inventa: se escribe un marcador como
`PENDIENTE_REQUISITOS_LANCHA` y el sitio lo muestra destacado con borde
punteado, para que no pase inadvertido. Para ver los que quedan:

```
grep -rn "PENDIENTE_" src
```
