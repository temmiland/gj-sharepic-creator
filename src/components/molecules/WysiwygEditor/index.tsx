/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useRef, useCallback, useId } from 'react';
import { toggleMarker } from '@/utils/toggle-marker';
import './WysiwygEditor.scss';

export type FormatAction = {
	label: string;
	icon: React.ReactNode;
	marker: string;
	lineLevel?: boolean;
};

type WysiwygEditorProps = {
	label: string;
	hint: string;
	value: string;
	onChange: (value: string) => void;
	actions: FormatAction[];
	rows?: number;
	maxLength?: number;
	placeholder?: string;
};

export function WysiwygEditor({ label, hint, value, onChange, actions, rows, maxLength, placeholder }: WysiwygEditorProps) {
	const id = useId();
	const textareaRef = useRef<HTMLTextAreaElement>(null);

	const applyFormat = useCallback((action: FormatAction) => {
		const textarea = textareaRef.current;
		if (!textarea) return;

		const start = textarea.selectionStart;
		const end = textarea.selectionEnd;

		if (action.lineLevel) {
			const lines = value.split('\n');
			let charCount = 0;
			let lineIndex = 0;

			for (let i = 0; i < lines.length; i++) {
				if (charCount + lines[i].length >= start) {
					lineIndex = i;
					break;
				}
				charCount += lines[i].length + 1;
			}

			const line = lines[lineIndex];
			const prefix = action.marker;

			if (line.startsWith(prefix)) {
				lines[lineIndex] = line.substring(prefix.length);
			} else {
				lines[lineIndex] = prefix + line;
			}

			onChange(lines.join('\n'));

			requestAnimationFrame(() => {
				textarea.focus();
			});
		} else {
			const next = toggleMarker(value, start, end, action.marker);
			onChange(next.value);

			requestAnimationFrame(() => {
				textarea.focus();
				textarea.setSelectionRange(next.start, next.end);
			});
		}
	}, [value, onChange]);

	return (
		<div className="wysiwyg-editor">
			<div className="wysiwyg-editor__toolbar">
				<label htmlFor={id}>{label}</label>
				{actions.map(action => (
					<button
						key={action.label}
						type="button"
						title={action.label}
						aria-label={action.label}
						// Keeps focus and selection in the textarea
						onMouseDown={event => event.preventDefault()}
						onClick={() => applyFormat(action)}
					>
						{action.icon}
					</button>
				))}
			</div>
			<textarea
				id={id}
				ref={textareaRef}
				aria-describedby={`${id}-hint`}
				value={value}
				onChange={event => onChange(event.target.value)}
				rows={rows}
				maxLength={maxLength}
				placeholder={placeholder}
			/>
			<p className="hint" id={`${id}-hint`}>{hint}</p>
		</div>
	);
}
