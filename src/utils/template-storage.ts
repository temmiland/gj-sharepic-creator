/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { getGallery } from '@/constants/templates';
import type { SharePicTemplate } from '@/types/template';
import { parseTemplate } from './template-validation';
import { generateUUID } from './uuid';

const STORAGE_KEY = 'gj-sharepic-custom-templates';

/** Keeps entries it can't read, so that saving never deletes them. */
function readEntries() {
	const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
	if (!Array.isArray(stored)) throw new Error('Vorlagenspeicher nicht lesbar');
	const entries = stored.map((raw: unknown) => ({ raw, template: parseTemplate(raw) }));
	// Older versions saved changed gallery templates under the original id
	const ids = new Set(entries.map(({ template }) => template?.id));
	for (const { template } of entries) {
		if (!template || !getGallery(template.templateType).some(({ id }) => id === template.id)) continue;
		let id = `local-${template.id}`;
		while (ids.has(id)) id = `local-${id}`;
		template.id = id;
		ids.add(id);
	}
	return entries;
}

export function loadCustomTemplates(): SharePicTemplate[] {
	try {
		return readEntries().flatMap(({ template }) => template ? [template] : []);
	} catch {
		return [];
	}
}

/** Independent of the id and the order of the keys, which the database changes */
const getContent = (template: SharePicTemplate) => JSON.stringify({ ...template, id: '' }, (_, value) => (
	value && typeof value === 'object' && !Array.isArray(value) ? Object.fromEntries(Object.entries(value).sort(([first], [second]) => first < second ? -1 : 1)) : value
));

/** Turns a shared or imported template into an own one. Opening it again returns the saved version instead of another copy. */
export function toOwnTemplate(template: SharePicTemplate): SharePicTemplate {
	const content = getContent(template);
	return loadCustomTemplates().find(own => getContent(own) === content) ?? { ...template, id: generateUUID() };
}

/** Replaces the template with the same id. Throws if the browser storage is full. */
export function saveCustomTemplate(template: SharePicTemplate): void {
	const entries = readEntries();
	const templates = entries.map(({ template, raw }) => template ?? raw);
	const index = entries.findIndex(entry => entry.template?.id === template.id);
	if (index >= 0) templates[index] = template;
	else templates.push(template);
	localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
}

export function removeCustomTemplate(id: string): void {
	const retained = readEntries().filter(entry => entry.template?.id !== id);
	localStorage.setItem(STORAGE_KEY, JSON.stringify(retained.map(({ template, raw }) => template ?? raw)));
}
