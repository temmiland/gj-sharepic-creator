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
import { getSupabase } from './supabase';

/**
 * Converts any image data URL to a blob via canvas, with optional downscaling.
 * Tries WebP first; falls back to JPEG for browsers that don't support WebP encoding (e.g. Safari).
 */
function toImageBlob(dataUrl: string, maxDimension?: number, quality = 0.9): Promise<Blob> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => {
			let { naturalWidth: w, naturalHeight: h } = img;
			if (maxDimension && (w > maxDimension || h > maxDimension)) {
				const ratio = Math.min(maxDimension / w, maxDimension / h);
				w = Math.round(w * ratio);
				h = Math.round(h * ratio);
			}
			const canvas = document.createElement('canvas');
			canvas.width = w;
			canvas.height = h;
			const ctx = canvas.getContext('2d');
			if (!ctx) {
				reject(new Error('Canvas context not available'));
				return;
			}
			ctx.drawImage(img, 0, 0, w, h);

			const toJpeg = () => {
				canvas.toBlob(blob => {
					if (blob) resolve(blob);
					else reject(new Error('Bildkonvertierung fehlgeschlagen'));
				}, 'image/jpeg', quality);
			};

			// Safari < 15 may return a PNG blob instead of null when WebP is unsupported.
			// Check the MIME type explicitly before accepting the WebP blob.
			canvas.toBlob(blob => {
				if (blob?.type === 'image/webp') resolve(blob);
				else toJpeg();
			}, 'image/webp', quality);
		};
		img.onerror = () => reject(new Error('Bild konnte nicht geladen werden'));
		img.src = dataUrl;
	});
}

/** Uploads a data URL and returns its public URL. The timestamp in the name lets old uploads be cleaned up. */
async function uploadImage(dataUrl: string, maxDimension?: number, quality?: number): Promise<string> {
	const blob = await toImageBlob(dataUrl, maxDimension, quality);
	const random = Math.random().toString(36).slice(2, 8);
	const filename = `${Date.now()}-${random}.${blob.type === 'image/webp' ? 'webp' : 'jpg'}`;
	const images = (await getSupabase()).storage.from('images');
	const { data, error } = await images.upload(filename, blob, { contentType: blob.type, upsert: false });
	if (error) throw error;
	return images.getPublicUrl(data.path).data.publicUrl;
}

/** Returns a copy of the template in which all embedded images are uploaded and linked. */
export async function uploadTemplateImages(template: SharePicTemplate, maxDimension?: number, quality?: number): Promise<SharePicTemplate> {
	const upload = async <T extends string | null>(src: T) => src?.startsWith('data:') ? uploadImage(src, maxDimension, quality) : src;
	const [backgroundImage, elements] = await Promise.all([
		upload(template.canvas.backgroundImage),
		Promise.all(template.elements.map(async element => element.type === 'image' ? { ...element, src: await upload(element.src) } : element)),
	]);
	return { ...template, canvas: { ...template.canvas, backgroundImage }, elements };
}
