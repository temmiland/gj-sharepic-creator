/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

/** Aligns an element with the edges or the center of the canvas. The guide is where to draw the line. */
export function snapAxis(position: number, size: number, extent: number, tolerance: number): { position: number; guide: number | null } {
	const center = (extent - size) / 2;
	for (const [target, guide] of [[center, extent / 2], [0, 0], [extent - size, extent]]) {
		if (Math.abs(position - target) <= tolerance) return { position: target, guide };
	}
	return { position, guide: null };
}
