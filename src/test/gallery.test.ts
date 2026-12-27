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
import { colorSets, highlightColors } from '@/constants/colors';
import { retiredTemplateIds, sharepicTemplates, storyTemplates } from '@/constants/templates';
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

	it('only references existing colours', () => {
		expect(templates.filter(({ canvas }) => !colorSets.some(({ name }) => name === canvas.colorSetName) || !highlightColors.some(({ name }) => name === canvas.highlightColorName))).toEqual([]);
	});

	it('matches the canvas of its format', () => {
		expect(new Set(sharepicTemplates.map(({ templateType, canvas }) => `${templateType} ${canvas.width}×${canvas.height}`))).toEqual(new Set(['sharepic 360×450']));
		expect(new Set(storyTemplates.map(({ templateType, canvas }) => `${templateType} ${canvas.width}×${canvas.height}`))).toEqual(new Set(['overlay 360×640']));
	});

	it('does not contain retired templates', () => {
		expect(templates.filter(({ id }) => retiredTemplateIds.includes(id))).toEqual([]);
	});
});
