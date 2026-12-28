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
import { parseTemplate } from '@/utils/template-validation';
import { generateUUID } from '@/utils/uuid';
import { getSupabase } from './supabase';

/** Templates enabled in the database, on top of the gallery */
export async function loadServerTemplates(type: TemplateType): Promise<SharePicTemplate[]> {
	const { data, error } = await (await getSupabase())
		.from('default_templates')
		.select('template, sort_order')
		.eq('template_type', type)
		.eq('enabled', true)
		.order('sort_order');
	if (error) throw error;
	return data.map(row => parseTemplate(row.template)).filter(template => template !== null);
}

/** Returns the id for the shared link. */
export async function createSharedTemplate(template: SharePicTemplate): Promise<string> {
	// Chosen here, because the table can't be read, not even right after saving
	const id = generateUUID();
	const { error } = await (await getSupabase()).from('shared_templates').insert({ id, template });
	if (error) throw error;
	return id;
}

/** Shared templates can only be read one by one with the id from the link, see supabase/schema.sql. */
export async function loadSharedTemplate(id: string): Promise<SharePicTemplate | null> {
	const { data, error } = await (await getSupabase()).rpc('get_shared_template', { template_id: id });
	if (error) throw error;
	// Anyone can store shared templates, so they are checked like an imported file
	const template = parseTemplate(data);
	return template && { ...template, id };
}

export async function submitTemplateForReview(template: SharePicTemplate, message: string): Promise<void> {
	const { error } = await (await getSupabase()).from('template_submissions').insert({ template, message: message.trim() || null });
	if (error) throw error;
}
