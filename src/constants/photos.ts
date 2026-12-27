/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

export type Photo = { name: string; path: string };

const photo = (file: string, name: string): Photo => ({ name, path: `/photos/${file}.webp` });

/** Freely usable photos (CC0), sources in public/photos/CREDITS.md */
export const photos: Photo[] = [
	photo('windkraft', 'Windräder'),
	photo('regenbogen', 'Regenbogenfahne'),
	photo('wohnen', 'Wohnhaus'),
	photo('fahrrad', 'Fahrrad'),
	photo('wald', 'Wald'),
	photo('bahn', 'Zug'),
	photo('konzert', 'Konzert'),
	photo('kaffee', 'Kaffeetasse'),
	photo('meer', 'Meer'),
	photo('lagerfeuer', 'Lagerfeuer'),
];
