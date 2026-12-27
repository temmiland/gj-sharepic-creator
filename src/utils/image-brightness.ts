/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { brightColorSet, darkColorSet } from '@/constants/colors';
import type { ColorSet } from '@/types/design-tokens';

/** Average brightness of an image, 0 to 255 */
function getBrightness(image: HTMLImageElement): number {
	const canvas = document.createElement('canvas');
	const context = canvas.getContext('2d');
	if (!context) throw new Error('Canvas context not available');
	canvas.width = image.width;
	canvas.height = image.height;
	context.drawImage(image, 0, 0);
	const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
	let sum = 0;
	for (let i = 0; i < data.length; i += 4) sum += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
	return sum / (data.length / 4);
}

/** Finds the scheme whose logo and text stay readable on the image. */
export async function getColorSetForImage(src: string): Promise<ColorSet> {
	const image = new Image();
	image.src = src;
	await image.decode();
	return getBrightness(image) < 180 ? darkColorSet : brightColorSet;
}
