/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

// Atomic Design: a component only uses components from lower levels, or, up to organisms, from their own.
const levels = ['atoms', 'molecules', 'organisms', 'layouts', 'pages']
const canUseSameLevel = ['atoms', 'molecules', 'organisms']

const atomicDesign = levels.map((level, index) => ({
	files: [`src/components/${level}/**/*.{ts,tsx}`],
	rules: {
		'no-restricted-imports': ['error', {
			patterns: [
				{
					group: levels.slice(index + (canUseSameLevel.includes(level) ? 1 : 0)).map(name => `@/components/${name}/*`),
					message: `${level} can only use lower levels.`,
				},
				...(index < 2 ? [{
					group: ['@/context/*', '@/hooks/useSharePic', '@/services/*'],
					message: 'Atoms and molecules get their data through props.',
				}] : []),
			].filter(({ group }) => group.length),
		}],
	},
}))

export default tseslint.config(
	{ ignores: ['dist'] },
	{
		extends: [js.configs.recommended, ...tseslint.configs.recommended],
		files: ['**/*.{ts,tsx}'],
		languageOptions: {
			ecmaVersion: 2020,
			globals: globals.browser,
		},
		plugins: {
			'react-hooks': reactHooks,
			'react-refresh': reactRefresh,
		},
		rules: {
			...reactHooks.configs.recommended.rules,
			'react-refresh/only-export-components': [
				'warn',
				{ allowConstantExport: true },
			],
		},
	},
	...atomicDesign,
	{
		// Not part of the interface, so it must not know any component
		files: ['src/{constants,context,hooks,services,types,utils}/**/*.{ts,tsx}'],
		rules: {
			'no-restricted-imports': ['error', { patterns: [{ group: ['@/components/*'], message: 'Logic must not depend on components.' }] }],
		},
	},
)
