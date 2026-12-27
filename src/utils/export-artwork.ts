/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { domToBlob } from 'modern-screenshot';
import type { CanvasConfig } from '@/constants/canvas';

export const EXPORT_SCALE = 3;

/** Renders an unscaled artwork as PNG in three times its size. */
export async function exportArtwork(artwork: HTMLElement, { width, height }: CanvasConfig): Promise<Blob> {
	await document.fonts.ready;
	return domToBlob(artwork, {
		width: width * EXPORT_SCALE,
		height: height * EXPORT_SCALE,
		style: {
			transform: `scale(${EXPORT_SCALE})`,
			transformOrigin: 'top left',
			width: `${width}px`,
			height: `${height}px`,
		},
	});
}
