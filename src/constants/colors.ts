/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { ColorSet, HighlightColor } from '@/types/design-tokens';

export const BLACK = '#000000';
export const WHITE = '#ffffff';
export const LIGHT_GREEN = '#c7ff7a';

export const colorSets: ColorSet[] = [
	{
		name: "Light Green",
		backgroundColor: LIGHT_GREEN,
		accentColor: BLACK
	},
	{
		name: "Green",
		backgroundColor: "#33c270",
		accentColor: LIGHT_GREEN
	},
	{
		name: "Lavendel",
		backgroundColor: "#9f88ff",
		accentColor: LIGHT_GREEN
	},
	{
		name: "Pink",
		backgroundColor: "#f28ade",
		accentColor: LIGHT_GREEN
	},
	{
		name: "Apricot",
		backgroundColor: "#ff8568",
		accentColor: LIGHT_GREEN
	},
	{
		name: "Black",
		backgroundColor: BLACK,
		accentColor: WHITE
	},
	{
		name: "White",
		backgroundColor: WHITE,
		accentColor: BLACK
	},
	{
		name: "Gradient 1",
		backgroundColor: "linear-gradient(45deg, #c7ff7a, #9f88ff, #f28ade, #ff8568)",
		accentColor: BLACK
	},
	{
		name: "Gradient 2",
		backgroundColor: "linear-gradient(45deg, #c7ff7a, #9f88ff, #f28ade)",
		accentColor: BLACK
	},
	{
		name: "Gradient 3",
		backgroundColor: "linear-gradient(45deg,  #9f88ff, #f28ade, #ff8568)",
		accentColor: BLACK
	},
	{
		name: "Gradient 4",
		backgroundColor: "linear-gradient(45deg,  #c7ff7a, #9f88ff)",
		accentColor: BLACK
	},
	{
		name: "Gradient 5",
		backgroundColor: "linear-gradient(45deg,  #9f88ff, #f28ade)",
		accentColor: BLACK
	},
	{
		name: "Gradient 6",
		backgroundColor: "linear-gradient(45deg,  #f28ade, #ff8568)",
		accentColor: BLACK
	}
];

/** Schemes with readable text on dark and on bright photos */
export const darkColorSet = colorSets.find(({ name }) => name === 'Black')!;
export const brightColorSet = colorSets.find(({ name }) => name === 'White')!;

export const highlightColors: HighlightColor[] = [
	{
		name: "Light Green",
		backgroundColor: LIGHT_GREEN,
	},
	{
		name: "Green",
		backgroundColor: "#33c270",
	},
	{
		name: "Lavendel",
		backgroundColor: "#9f88ff",
	},
	{
		name: "Pink",
		backgroundColor: "#f28ade",
	},
	{
		name: "Apricot",
		backgroundColor: "#ff8568",
	},
	{
		name: "Black",
		backgroundColor: BLACK,
	},
	{
		name: "White",
		backgroundColor: WHITE,
	},
];
