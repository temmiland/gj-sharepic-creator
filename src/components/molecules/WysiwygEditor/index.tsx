/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useId, useRef } from 'react';
import { toggleLineMarker, toggleMarker } from '@/utils/toggle-marker';
import './WysiwygEditor.scss';

export type FormatAction = {
	label: string;
	icon: React.ReactNode;
	marker: string;
	/** Marks the whole line at its start instead of the selection */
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

	const applyFormat = ({ marker, lineLevel }: FormatAction) => {
		const textarea = textareaRef.current!;
		const toggle = lineLevel ? toggleLineMarker : toggleMarker;
		const next = toggle(value, textarea.selectionStart, textarea.selectionEnd, marker);
		onChange(next.value);
		// The textarea gets the new text with the next render
		requestAnimationFrame(() => {
			textarea.focus();
			textarea.setSelectionRange(next.start, next.end);
		});
	};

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
