/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { version } from './package.json'

// https://vite.dev/config/
export default defineConfig({
	server: {
		host: true
	},
	plugins: [react()],
	define: {
		__APP_VERSION__: JSON.stringify(version),
	},
	resolve: {
		alias: [{ find: '@', replacement: '/src' }],
	},
	build: {
		rollupOptions: {
			output: {
				manualChunks: {
					'react-vendor': ['react', 'react-dom', 'react-dom/client', 'react-router'],
					'screenshot': ['modern-screenshot'],
				},
			},
		},
		chunkSizeWarningLimit: 500,
	},
})
