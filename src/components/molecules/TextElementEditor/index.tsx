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
import { TEXT_DEFAULTS } from '@/constants/text';
import type { ElementEditorProps, TextElement } from '@/types/template';
import './TextElementEditor.scss';

const actions: FormatAction[] = [
	{ label: 'Fett', icon: <strong>B</strong>, marker: '*' },
	{ label: 'Kursiv', icon: <em>I</em>, marker: '_' },
	{ label: 'Durchgestrichen', icon: <s>S</s>, marker: '~' },
	{ label: 'Akzentfarbe', icon: <span className="accent-sample">A</span>, marker: '%' },
	{ label: 'Highlightfarbe', icon: <mark>H</mark>, marker: '#' },
];

export function TextElementEditor({ element, onChange }: ElementEditorProps<TextElement>) {
	const {
		content, width,
		fontSize = TEXT_DEFAULTS.fontSize,
		lineHeight = TEXT_DEFAULTS.lineHeight,
		paragraphGap = TEXT_DEFAULTS.paragraphGap,
	} = element;
	return (
		<>
			<WysiwygEditor
				label="Text"
				value={content.join('\n')}
				onChange={value => onChange({ content: value.split(/\r?\n/) })}
				actions={actions}
				rows={6}
				placeholder="Dein Text"
				hint="Markiere Text und wähle darüber eine Formatierung."
			/>
			<RangeInput label="Schriftgröße" min={1} max={3} step={.05} value={fontSize} display={`${Math.round(fontSize * 10)} px`} onChange={fontSize => onChange({ fontSize })} />
			<RangeInput label="Zeilenabstand" min={1} max={2.4} step={.05} value={lineHeight} display={`${Math.round(lineHeight * 100)} %`} onChange={lineHeight => onChange({ lineHeight })} />
			<RangeInput label="Absatzabstand" min={0} max={3} step={.05} value={paragraphGap} display={`${Math.round(paragraphGap * fontSize * 10)} px`} onChange={paragraphGap => onChange({ paragraphGap })} />
			<RangeInput label="Breite" min={50} max={360} value={width} display={`${Math.round(width)} px`} onChange={width => onChange({ width })} />
		</>
	);
}
