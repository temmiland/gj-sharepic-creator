/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { SharePicTemplate, TemplateType } from '@/types/template';
import { downloadBlob } from './download';
import { parseTemplate } from './template-validation';

export function exportTemplateAsJson(template: SharePicTemplate): void {
	downloadBlob(new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' }), `template-${template.id}.json`);
}

/** Error messages are shown to the user. */
export async function importTemplateFromFile(file: File, expectedType: TemplateType): Promise<SharePicTemplate> {
	const text = await file.text().catch(() => { throw new Error('Datei konnte nicht gelesen werden'); });
	let content: unknown;
	try {
		content = JSON.parse(text);
	} catch {
		throw new Error('JSON konnte nicht gelesen werden');
	}
	const template = parseTemplate(content);
	if (!template) throw new Error('Ungültiges Template-Format');
	if (template.templateType !== expectedType) {
		throw new Error(`Falscher Template-Typ. Hier können nur ${expectedType === 'overlay' ? 'Story-Overlay' : 'SharePic'}-Vorlagen importiert werden.`);
	}
	return template;
}
