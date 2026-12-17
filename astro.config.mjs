// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
	site: 'https://capitanchristiansen.cl',
	// Debe coincidir con "html_handling": "force-trailing-slash" en wrangler.jsonc,
	// o el sitio entra en un bucle de redirecciones al desplegarse.
	trailingSlash: 'always',
	build: { format: 'directory' },
});
