/// <reference types="vite/client" />

declare module '*.scss' {
	const classes: Record<string, string>;
	export default classes;
}

/** Version from package.json, set in vite.config.ts */
declare const __APP_VERSION__: string;
