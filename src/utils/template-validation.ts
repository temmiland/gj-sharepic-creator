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
const positive = (value: unknown) => typeof value === 'number' && Number.isFinite(value) && value > 0;
const optionalNumber = (value: unknown) => value === undefined || Number.isFinite(value);

/** Only what every element needs to be rendered. Missing optional values must not cost anyone a saved template. */
function isElement(value: unknown): boolean {
	if (!isObject(value)) return false;
	if (typeof value.id !== 'string' || !value.id || !Number.isFinite(value.x) || !Number.isFinite(value.y) || typeof value.visible !== 'boolean') return false;
	if (value.locked !== undefined && typeof value.locked !== 'boolean') return false;
	if (value.layer !== undefined && (!Number.isSafeInteger(value.layer) || Number(value.layer) < 2 || Number(value.layer) > 1000000)) return false;
	switch (value.type) {
		case 'heading':
			return isTextLines(value.content) && positive(value.width) && positive(value.fontSize) && optionalNumber(value.lineGap)
				&& (value.plain === undefined || typeof value.plain === 'boolean');
		case 'text':
			return isTextLines(value.content) && positive(value.width) && optionalNumber(value.paragraphGap)
				&& (value.fontSize === undefined || positive(value.fontSize)) && (value.lineHeight === undefined || positive(value.lineHeight));
		case 'image':
			return typeof value.src === 'string' && positive(value.width) && positive(value.height) && optionalNumber(value.rotation)
				&& typeof value.opacity === 'number' && value.opacity >= 0 && value.opacity <= 1;
		case 'logo': return typeof value.localGroup === 'string';
		case 'arrow': return value.size === undefined || positive(value.size);
		case 'pictogram': return typeof value.pictogramName === 'string' && positive(value.size);
		default: return false;
	}
}

/** Checks data from files, links, the server or the browser storage. Returns null if it can't be rendered. */
export function parseTemplate(value: unknown): SharePicTemplate | null {
	if (!isObject(value) || !isObject(value.canvas)) return null;
	const { id, name, version, canvas, elements } = value;
	if (typeof id !== 'string' || !id || typeof name !== 'string' || (version !== 1 && version !== 2)) return null;
	if (!positive(canvas.width) || !positive(canvas.height) || !Number.isFinite(canvas.backgroundBlur) || !Number.isFinite(canvas.backgroundBrightness)) return null;
	if (typeof canvas.backgroundPositionValue !== 'string' || (canvas.backgroundImage !== null && typeof canvas.backgroundImage !== 'string')) return null;
	if (typeof canvas.colorSetName !== 'string' || typeof canvas.highlightColorName !== 'string') return null;
	if (!Array.isArray(elements) || !elements.every(isElement)) return null;
	if (new Set(elements.map(element => element.id)).size !== elements.length) return null;
	// Old templates have no type, their height tells it
	const templateType = value.templateType || (Number(canvas.height) >= 600 ? 'overlay' : 'sharepic');
	if (templateType !== 'overlay' && templateType !== 'sharepic') return null;
	return { ...value, templateType, elements: elements.map(element => element.type === 'arrow' && element.size === undefined ? { ...element, size: 50 } : element) } as SharePicTemplate;
}
