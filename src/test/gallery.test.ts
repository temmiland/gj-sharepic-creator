/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { describe, expect, it } from 'vitest';
import { sharepicTemplates, storyTemplates } from '@/constants/gallery';
import { pictograms } from '@/constants/pictograms';
import { photos } from '@/constants/photos';
import { stickers } from '@/constants/stickers';

const files = Object.keys(import.meta.glob('/public/**/*.{svg,webp,png,jpg}'));

describe('Gallery', () => {
	const templates = [...sharepicTemplates, ...storyTemplates];

	it('uses unique ids', () => {
		expect(new Set(templates.map(template => template.id)).size).toBe(templates.length);
	});

	it('only references existing images', () => {
		const paths = [
			...stickers.map(sticker => sticker.path),
			...photos.map(photo => photo.path),
			...templates.flatMap(({ canvas, elements }) => [canvas.backgroundImage, ...elements.map(element => element.type === 'image' ? element.src : null)]),
		].filter(path => path !== null);
		expect(paths.filter(path => !files.includes(`/public${path}`))).toEqual([]);
	});

	it('only references existing pictograms', () => {
		const names = templates.flatMap(({ elements }) => elements.flatMap(element => element.type === 'pictogram' ? element.pictogramName : []));
		expect(names.filter(name => !pictograms.some(pictogram => pictogram.name === name))).toEqual([]);
	});
});
