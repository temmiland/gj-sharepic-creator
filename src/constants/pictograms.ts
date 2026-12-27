/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { Pictogram } from '@/types/design-tokens';

/** Names are stored in templates and match the files in public/pictograms. */
const names = [
	'Ackerpflanze', 'Apfel', 'Appell', 'Arbeit', 'Atomkraftwerk', 'Ausrufezeichen', 'Bahn', 'Banner',
	'Basketball', 'BrennendeErde', 'Bus', 'Cannabis', 'Chips', 'Computer', 'CoronaMaske', 'Doener',
	'Durstloescher', 'Erde', 'Fabrik', 'Federball', 'Feuer', 'Flasche', 'Fragezeichen', 'Fussball', 'Geld',
	'Gluehbirne', 'Haengepflanze', 'Handschlag', 'Handy', 'Koffer', 'Kohlebagger', 'Laptop', 'Liegestuhl',
	'Muelleimer', 'Musikbox', 'Note', 'Ort', 'Rollstuhl', 'Schwimmen', 'Sonne', 'Sonnenbrille', 'Sprechblase',
	'Steikweste', 'Streikfaust', 'Tasse', 'Topfpflanze', 'Trillerpfeife', 'Wasserstation', 'Windrad', 'Zeit',
];

export const pictograms: Pictogram[] = names.map(name => ({ name, path: `/pictograms/${name}.svg` }));
