/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { WysiwygEditor } from '@/components/molecules/WysiwygEditor';
import type { FormatAction } from '@/components/molecules/WysiwygEditor';

const headingActions: FormatAction[] = [
	{ label: 'Zeile hervorheben', icon: <mark>Zeile</mark>, marker: '*', lineLevel: true },
	{ label: 'Auswahl hervorheben', icon: <span><mark>Aus</mark>wahl</span>, marker: '#' },
];

export function EditorHeading({ value, onChange }: { value: string; onChange: (value: string) => void }) {
	return (
		<WysiwygEditor
			label="Überschrift"
			value={value}
			onChange={onChange}
			actions={headingActions}
			rows={4}
			maxLength={100}
			placeholder="Deine Überschrift"
			hint="Bis zu 5 Zeilen. Zeilen mit * am Anfang werden hervorgehoben."
		/>
	);
}
