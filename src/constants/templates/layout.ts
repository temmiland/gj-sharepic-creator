/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { SharePicTemplate, TemplateElement } from '@/types/template';
import { getCanvasConfig } from '@/constants/canvas';
import { stickers } from '@/constants/stickers';

type Heading = { lines: string[]; x?: number; y: number; size: number };
type Note = { lines: string[]; x?: number; y: number; width?: number; size?: number; gap?: number };
type Placed = { name: string; x: number; y: number; width: number; rotation?: number };

type Layout = {
	color: string;
	highlight?: string;
	/** Headings without a box behind them */
	plain?: boolean;
	headings: Heading[];
	notes?: Note[];
	icons?: { name: string; x: number; y: number; size: number }[];
	/** Tilted or cropped photos on the canvas, as opposed to the background photo */
	pictures?: Placed[];
	stickers?: Placed[];
	background?: string;
	brightness?: number;
	arrow?: boolean;
	story?: boolean;
};

const PHOTO_RATIO = 1830 / 1560;

/** Builds a full template from the short notation in this folder. */
export function poster(id: string, name: string, layout: Layout): SharePicTemplate {
	const { width: canvasWidth, height, templateType } = getCanvasConfig(layout.story ? 'overlay' : 'sharepic');
	const image = (key: string, { x, y, width, rotation = 0 }: Placed, src: string, ratio: number): TemplateElement => (
		{ type: 'image', id: key, visible: true, x, y, src, width, height: Math.round(width * ratio), opacity: 1, rotation }
	);
	const elements: TemplateElement[] = [
		...layout.headings.map(({ lines, x = 26, y, size }, index): TemplateElement => (
			{ type: 'heading', id: `title-${index + 1}`, visible: true, x, y, width: 334 - x, fontSize: size, content: lines, plain: layout.plain }
		)),
		...(layout.notes ?? []).map(({ lines, x = 28, y, width = 332 - x, size = 1.6, gap }, index): TemplateElement => (
			{ type: 'text', id: `text-${index + 1}`, visible: true, x, y, width, content: lines, fontSize: size, paragraphGap: gap }
		)),
		...(layout.icons ?? []).map(({ name: pictogramName, ...rest }, index): TemplateElement => (
			{ type: 'pictogram', id: `icon-${index + 1}`, visible: true, pictogramName, ...rest }
		)),
		...(layout.pictures ?? []).map((picture, index) => image(`picture-${index + 1}`, picture, `/photos/${picture.name}.webp`, PHOTO_RATIO)),
		...(layout.stickers ?? []).map((placed, index) => {
			const { path, ratio } = stickers.find(sticker => sticker.name === placed.name)!;
			return image(`sticker-${index + 1}`, placed, path, ratio);
		}),
		{ type: 'logo', id: 'logo', visible: true, x: 15, y: height - 46, localGroup: 'Sachsen' },
	];
	if (layout.arrow) elements.push({ type: 'arrow', id: 'arrow', visible: true, x: 304, y: height - 54, size: 50 });
	return {
		id, name, version: 1, templateType,
		canvas: {
			width: canvasWidth, height, colorSetName: layout.color, highlightColorName: layout.highlight ?? 'Light Green',
			backgroundImage: layout.background ? `/photos/${layout.background}.webp` : null,
			backgroundPositionValue: 'center', backgroundBlur: 0, backgroundBrightness: layout.brightness ?? 100,
		},
		elements,
	};
}
