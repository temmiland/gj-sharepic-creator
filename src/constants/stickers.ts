/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

export type Sticker = { name: string; path: string; ratio: number };

const sticker = (file: string, name: string, ratio: number): Sticker => ({ name, path: `/stickers/${file}.svg`, ratio });

/** Decorative graphics. They are placed as image elements, ratio is height / width. */
export const stickers: Sticker[] = [
	sticker('zacken-pink', 'Zacken Pink', 1),
	sticker('zacken-lavendel', 'Zacken Lavendel', 1),
	sticker('zacken-hellgruen', 'Zacken Hellgrün', 1),
	sticker('zacken-apricot', 'Zacken Apricot', 1),
	sticker('megafon-pink', 'Megafon Pink', 360 / 420),
	sticker('megafon-lavendel', 'Megafon Lavendel', 360 / 420),
	sticker('zitat-schwarz', 'Anführungszeichen Schwarz', 320 / 390),
	sticker('zitat-weiss', 'Anführungszeichen Weiß', 320 / 390),
	sticker('kringel-schwarz', 'Kringel Schwarz', 112 / 480),
	sticker('kringel-hellgruen', 'Kringel Hellgrün', 112 / 480),
	sticker('kringel-weiss', 'Kringel Weiß', 112 / 480),
	sticker('pinsel-schwarz', 'Pinselstrich Schwarz', 144 / 800),
	sticker('pinsel-pink', 'Pinselstrich Pink', 144 / 800),
	sticker('pfeile-schwarz', 'Pfeile Schwarz', 160 / 240),
	sticker('funkeln-weiss', 'Funkeln Weiß', 1),
	sticker('funkeln-schwarz', 'Funkeln Schwarz', 1),
];

export const isSticker = (src: string) => src.startsWith('/stickers/');
