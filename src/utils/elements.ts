/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { isSticker, stickers } from '@/constants/stickers';
import type { CanvasConfig } from '@/constants/canvas';
import type { ImageElement, TemplateElement, TemplateElementType } from '@/types/template';
import { generateUUID } from './uuid';

const typeLabels: Record<TemplateElementType, string> = {
	heading: 'Überschrift',
	text: 'Text',
	logo: 'Logo',
	arrow: 'Pfeil',
	pictogram: 'Piktogramm',
	image: 'Bild',
};

export const getElementTypeLabel = (type: TemplateElementType) => typeLabels[type];

export const getElementLabel = (element: TemplateElement) =>
	element.type === 'image' && isSticker(element.src) ? 'Sticker' : typeLabels[element.type];

/** Short excerpt so several elements of the same type stay distinguishable. */
export function getElementSummary(element: TemplateElement): string {
	switch (element.type) {
		case 'heading':
		case 'text': return element.content.join(' ').replace(/[*#%~_]/g, '').trim();
		case 'logo': return element.localGroup;
		case 'pictogram': return element.pictogramName;
		default: return '';
	}
}

const createId = (type: TemplateElementType) => `${type}-${generateUUID().slice(0, 8)}`;

export function createElement(type: Exclude<TemplateElementType, 'image'>, { height }: CanvasConfig): TemplateElement {
	const id = createId(type);
	switch (type) {
		case 'heading': return { id, type, x: 29, y: 75, visible: true, content: ['Überschrift'], fontSize: 3.75, width: 297 };
		case 'text': return { id, type, x: 29, y: 200, visible: true, content: ['Dein Text'], width: 297 };
		case 'logo': return { id, type, x: 12, y: height - 45, visible: true, localGroup: '' };
		case 'arrow': return { id, type, x: 308, y: height - 52, visible: true, size: 50 };
		case 'pictogram': return { id, type, x: 100, y: 100, visible: true, pictogramName: 'Banner', size: 18 };
	}
}

export function createImageElement(image: Pick<ImageElement, 'src' | 'width' | 'height'>, canvas: CanvasConfig): ImageElement {
	return {
		id: createId('image'), type: 'image', visible: true, opacity: 1, rotation: 0, ...image,
		x: Math.round((canvas.width - image.width) / 2),
		y: Math.round((canvas.height - image.height) / 2),
	};
}

export function createStickerElement(canvas: CanvasConfig): ImageElement {
	return { ...createImageElement({ src: stickers[0].path, width: 140, height: 140 }, canvas), y: 110 };
}
