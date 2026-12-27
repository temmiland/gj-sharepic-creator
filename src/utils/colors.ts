/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { BLACK, WHITE } from '@/constants/colors';

const labels: Record<string, string> = {
	'Light Green': 'Hellgrün',
	'Green': 'Grün',
	'Black': 'Schwarz',
	'White': 'Weiß',
};

/** Colour names are stored in templates and must not change, so they are only translated for display. */
export function getColorLabel(name: string): string {
	return labels[name] ?? name.replace('Gradient', 'Verlauf');
}

/** Text is black on every brand colour, only black itself needs white. */
export const getTextColor = (background: string) => background === BLACK ? WHITE : BLACK;

export function getOutlineColor(background: string): string {
	const light = 'rgba(255,255,255,0.9)';
	if (!background.startsWith('#')) return light;
	const [red, green, blue] = [1, 3, 5].map(index => parseInt(background.slice(index, index + 2), 16));
	return (0.299 * red + 0.587 * green + 0.114 * blue) / 255 > 0.6 ? 'rgba(0,0,0,0.7)' : light;
}
