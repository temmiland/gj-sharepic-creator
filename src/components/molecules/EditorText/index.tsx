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
import './EditorText.scss';

type EditorTextProps = {
	value: string;
	onChange: (value: string) => void;
};

const textActions: FormatAction[] = [
	{ label: 'Fett', icon: <strong>B</strong>, marker: '*' },
	{ label: 'Kursiv', icon: <em>I</em>, marker: '_' },
	{ label: 'Durchgestrichen', icon: <s>S</s>, marker: '~' },
	{ label: 'Akzentfarbe', icon: <span className="editor-text-accent">A</span>, marker: '%' },
	{ label: 'Highlightfarbe', icon: <mark>H</mark>, marker: '#' },
];

export function EditorText({ value, onChange }: EditorTextProps) {
	return (
		<WysiwygEditor
			label="Text"
			value={value}
			onChange={onChange}
			actions={textActions}
			rows={6}
			placeholder="Dein Text"
			hint="Markiere Text und wähle darüber eine Formatierung."
		/>
	);
}
