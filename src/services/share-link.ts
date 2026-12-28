/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { SHARED_DAYS } from '@/constants/retention';
import type { SharePicTemplate } from '@/types/template';
import { copyToClipboard } from '@/utils/clipboard';
import { encodeTemplateForUrl, hasDataUrls } from '@/utils/template-url';
import { hasServer } from './supabase';
import { uploadTemplateImages } from './template-images';
import { createSharedTemplate } from './templates';

async function createLink(template: SharePicTemplate): Promise<string> {
	const id = await createSharedTemplate(await uploadTemplateImages(template));
	return `${window.location.origin}${window.location.pathname}?id=${id}`;
}

/** Copies a link to the template. Returns an error message for the user, or null if it worked. */
export async function copyTemplateLink(template: SharePicTemplate): Promise<string | null> {
	if (!hasServer && hasDataUrls(template)) return 'Ohne Server lassen sich eigene Bilder nur per JSON-Datei teilen.';
	if (hasServer && hasDataUrls(template) && !window.confirm(`Eigene Bilder werden hochgeladen und sind ${SHARED_DAYS} Tage lang über den Link öffentlich abrufbar. Fortfahren?`)) return 'Teilen abgebrochen.';
	try {
		if (!hasServer) {
			await copyToClipboard(`${window.location.origin}${window.location.pathname}?t=${encodeTemplateForUrl(template)}`);
		} else if (typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
			// Safari only allows copying right after the click, so the link follows as a promise
			const link = createLink(template).then(url => new Blob([url], { type: 'text/plain' }));
			await navigator.clipboard.write([new ClipboardItem({ 'text/plain': link })]);
		} else {
			await copyToClipboard(await createLink(template));
		}
		return null;
	} catch {
		return 'Der Link konnte nicht kopiert werden.';
	}
}
