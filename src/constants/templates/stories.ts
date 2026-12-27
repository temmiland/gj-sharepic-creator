/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { SharePicTemplate } from '@/types/template';
import { poster } from './layout';

export const storyTemplates: SharePicTemplate[] = [
	poster('story-meeting', 'Titel unten', {
		color: 'Black', story: true,
		headings: [{ lines: ['Komm', '*vorbei!'], y: 418, size: 4.5 }],
	}),
	poster('story-today', 'Titel oben', {
		color: 'White', highlight: 'Pink', story: true,
		headings: [{ lines: ['*Heute', 'geht’s los!'], y: 62, size: 4.6 }],
		stickers: [{ name: 'Zacken Lavendel', x: 262, y: 26, width: 120 }],
	}),
	poster('story-question', 'Fragerunde', {
		color: 'White', highlight: 'Pink', story: true,
		headings: [{ lines: ['Frag'], y: 96, size: 8 }, { lines: ['*uns!'], x: 126, y: 191, size: 8 }],
		notes: [{ lines: ['%Hier drunter passt dein Fragen-Sticker%'], x: 60, y: 304, size: 1.5 }],
		stickers: [{ name: 'Zacken Hellgrün', x: 188, y: 26, width: 190, rotation: 8 }],
	}),
	poster('story-event', 'Termin', {
		color: 'Black', highlight: 'Pink', story: true,
		headings: [{ lines: ['Offenes Treffen'], y: 372, size: 3.6 }, { lines: ['*Di, 18:30'], y: 418, size: 6 }],
		notes: [{ lines: ['%Grünen Quartier, Leipzig%'], y: 492, size: 1.7 }],
	}),
	poster('story-demo', 'Piktogramm und Titel', {
		color: 'Lavendel', story: true,
		headings: [{ lines: ['Gemeinsam', '*auf die Straße!'], y: 417, size: 3.75 }],
		icons: [{ name: 'Streikfaust', x: 64, y: 1, size: 23 }],
	}),
];
