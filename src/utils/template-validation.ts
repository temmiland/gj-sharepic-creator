/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { SharePicTemplate } from '@/types/template';

type Unknown = Record<string, unknown>;

const isObject = (value: unknown): value is Unknown => typeof value === 'object' && value !== null;
const isTextLines = (value: unknown) => Array.isArray(value) && value.every(line => typeof line === 'string');

/** Only what every element needs to be rendered. Missing optional values must not cost anyone a saved template. */
function isElement(value: unknown): boolean {
	if (!isObject(value)) return false;
	if (typeof value.id !== 'string' || typeof value.x !== 'number' || typeof value.y !== 'number' || typeof value.visible !== 'boolean') return false;
	switch (value.type) {
		case 'heading':
		case 'text': return isTextLines(value.content);
		case 'image': return typeof value.src === 'string';
		case 'logo':
		case 'arrow':
		case 'pictogram': return true;
		default: return false;
	}
}

/** Checks data from files, links, the server or the browser storage. Returns null if it can't be rendered. */
export function parseTemplate(value: unknown): SharePicTemplate | null {
	if (!isObject(value) || !isObject(value.canvas)) return null;
	const { id, name, version, canvas, elements } = value;
	if (typeof id !== 'string' || typeof name !== 'string' || typeof version !== 'number') return null;
	if (typeof canvas.colorSetName !== 'string' || typeof canvas.highlightColorName !== 'string') return null;
	if (!Array.isArray(elements) || !elements.every(isElement)) return null;
	// Old templates have no type, their height tells it
	const templateType = value.templateType || (Number(canvas.height) >= 600 ? 'overlay' : 'sharepic');
	return { ...value, templateType } as SharePicTemplate;
}
