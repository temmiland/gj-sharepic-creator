/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { RangeInput } from '@/components/atoms/RangeInput';
import { WysiwygEditor, type FormatAction } from '@/components/molecules/WysiwygEditor';
import type { ElementEditorProps, HeadingElement } from '@/types/template';

const MAX_LINES = 5;

const actions: FormatAction[] = [
	{ label: 'Zeile hervorheben', icon: <mark>Zeile</mark>, marker: '*', lineLevel: true },
	{ label: 'Auswahl hervorheben', icon: <span><mark>Aus</mark>wahl</span>, marker: '#' },
];

export function HeadingElementEditor({ element, onChange }: ElementEditorProps<HeadingElement>) {
	const { content, plain, fontSize, lineGap = 0 } = element;
	return (
		<>
			<WysiwygEditor
				label="Überschrift"
				value={content.join('\n')}
				onChange={value => onChange({ content: value.split(/\r?\n/).slice(0, MAX_LINES) })}
				actions={actions}
				rows={4}
				maxLength={100}
				placeholder="Deine Überschrift"
				hint={`Bis zu ${MAX_LINES} Zeilen. Zeilen mit * am Anfang werden hervorgehoben.`}
			/>
			<label className="check">
				<input type="checkbox" checked={!plain} onChange={event => onChange({ plain: !event.target.checked })} />
				Kasten hinter dem Text
			</label>
			<RangeInput label="Schriftgröße" min={1} max={16} step={.05} value={fontSize} display={`${Math.round(fontSize * 10)} px`} onChange={fontSize => onChange({ fontSize })} />
			<RangeInput label="Zeilenabstand" min={-16} max={32} value={lineGap} display={`${lineGap} px`} onChange={lineGap => onChange({ lineGap })} />
		</>
	);
}
