interface ImportMetaEnv {
	/** Número de WhatsApp sin signos ni espacios. Se necesita al compilar. */
	readonly PUBLIC_WHATSAPP: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}
