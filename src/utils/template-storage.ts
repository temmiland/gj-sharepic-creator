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

const STORAGE_KEY = 'gj-sharepic-custom-templates';

const store = (templates: SharePicTemplate[]) => localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));

export function loadCustomTemplates(): SharePicTemplate[] {
	try {
		const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
		return Array.isArray(stored) ? stored.map(parseTemplate).filter(template => template !== null) : [];
	} catch {
		return [];
	}
}

/** Replaces the template with the same id. Throws if the browser storage is full. */
export function saveCustomTemplate(template: SharePicTemplate): void {
	const templates = loadCustomTemplates();
	const index = templates.findIndex(({ id }) => id === template.id);
	if (index >= 0) templates[index] = template;
	else templates.push(template);
	store(templates);
}

export function removeCustomTemplate(id: string): void {
	store(loadCustomTemplates().filter(template => template.id !== id));
}
