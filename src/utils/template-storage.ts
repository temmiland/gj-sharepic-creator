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
import { parseTemplate } from './template-validation';
import { getGallery } from '@/constants/templates';
import { generateUUID } from './uuid';

const STORAGE_KEY = 'gj-sharepic-custom-templates';

export const independentCopy = (template: SharePicTemplate): SharePicTemplate => ({ ...template, id: generateUUID() });

function readEntries() {
	const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
	if (!Array.isArray(stored)) throw new Error('Vorlagenspeicher nicht lesbar');
	const entries = stored.map((raw: unknown) => ({ raw, template: parseTemplate(raw) }));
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
