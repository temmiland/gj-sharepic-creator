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

const isDataUrl = (src: string | null) => !!src?.startsWith('data:');

/** Uploaded images only exist as data URLs, which are too long for a link. */
export function hasDataUrls({ canvas, elements }: SharePicTemplate): boolean {
	return isDataUrl(canvas.backgroundImage) || elements.some(element => element.type === 'image' && isDataUrl(element.src));
}

export function encodeTemplateForUrl(template: SharePicTemplate): string {
	const { canvas, elements } = template;
	return encodeURIComponent(JSON.stringify({
		...template,
		canvas: { ...canvas, backgroundImage: isDataUrl(canvas.backgroundImage) ? null : canvas.backgroundImage },
		elements: elements.map(element => element.type === 'image' && isDataUrl(element.src) ? { ...element, src: '' } : element),
	}));
}

/** Reads a template from the ?t= parameter. */
export function decodeTemplateFromUrl(search = window.location.search): SharePicTemplate | null {
	try {
		const raw = new URLSearchParams(search).get('t');
		if (!raw) return null;
		// Some apps encode a shared link a second time
		return parseTemplate(JSON.parse(raw.startsWith('{') ? raw : decodeURIComponent(raw)));
	} catch {
		return null;
	}
}
