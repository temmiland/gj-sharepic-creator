/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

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
