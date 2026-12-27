/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { supabase } from '@/lib/supabase';
import { copyToClipboard } from './clipboard';
import { encodeTemplateForUrl } from './template-io';
import { uploadTemplateImages } from './image-upload';
import type { SharePicTemplate } from '@/types/template';

export async function copyTemplateLink(template: SharePicTemplate): Promise<void> {
	const base = `${window.location.origin}${window.location.pathname}`;
	if (!supabase) {
		if (template.elements.some(element => element.type === 'image' && element.src.startsWith('data:')) || template.canvas.backgroundImage?.startsWith('data:')) {
			throw new Error('Ohne Server lassen sich eigene Bilder nur per JSON-Datei teilen.');
		}
		return copyToClipboard(`${base}?t=${encodeTemplateForUrl(template)}`);
	}
	const clone = structuredClone(template);
	const link = uploadTemplateImages(clone).then(() => saveTemplateToSupabase(clone)).then(id => `${base}?id=${id}`);
	if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
		await navigator.clipboard.write([
			new ClipboardItem({ 'text/plain': link.then(url => new Blob([url], { type: 'text/plain' })) }),
		]);
	} else {
		await copyToClipboard(await link);
	}
}

export async function saveTemplateToSupabase(template: SharePicTemplate): Promise<string> {
	if (!supabase) throw new Error('Teilen ist nicht konfiguriert.');
	const { data, error } = await supabase
		.from('shared_templates')
		.insert({ template })
		.select('id')
		.single();
	if (error) throw error;
	return data.id as string;
}

export async function submitTemplateForReview(template: SharePicTemplate, message?: string): Promise<void> {
	if (!supabase) throw new Error('Einreichen ist nicht konfiguriert.');
	const { error } = await supabase
		.from('template_submissions')
		.insert({ template, message: message || null });
	if (error) throw error;
}

export async function loadTemplateFromSupabase(id: string): Promise<SharePicTemplate | null> {
	if (!supabase) return null;
	const { data, error } = await supabase
		.from('shared_templates')
		.select('template')
		.eq('id', id)
		.single();
	if (error) return null;
	return data.template as SharePicTemplate;
}
