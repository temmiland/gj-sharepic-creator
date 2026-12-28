/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useEffect } from 'react';
import type { SharePicContextValue } from '@/context/sharepic-context';

const arrows: Record<string, [number, number]> = {
	ArrowLeft: [-1, 0],
	ArrowRight: [1, 0],
	ArrowUp: [0, -1],
	ArrowDown: [0, 1],
};

/** Undo, redo, and moving, deleting or deselecting the selected element. Form fields keep their own keys. */
export function useEditorShortcuts({ state, dispatch, undo, redo }: Pick<SharePicContextValue, 'state' | 'dispatch' | 'undo' | 'redo'>) {
	const { elements, selectedElementId } = state;

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.defaultPrevented || event.isComposing) return;
			// The fullscreen view only takes them while editing
			if (document.querySelector('dialog[open]:not(:has(.template-element))')) return;
			if (['INPUT', 'TEXTAREA', 'SELECT'].includes((event.target as HTMLElement).tagName)) return;

			const key = event.key.toLowerCase();
			if ((event.ctrlKey || event.metaKey) && (key === 'z' || key === 'y')) {
				event.preventDefault();
				if (key === 'y' || event.shiftKey) redo();
				else undo();
				return;
			}

			const element = elements.find(({ id }) => id === selectedElementId);
			if (!element) return;
			if (event.key === 'Escape') {
				dispatch({ type: 'SELECT_ELEMENT', payload: null });
			} else if (element.locked) {
				return;
			} else if (event.key === 'Delete' || event.key === 'Backspace') {
				event.preventDefault();
				dispatch({ type: 'REMOVE_ELEMENT', payload: element.id });
			} else if (event.key in arrows) {
				event.preventDefault();
				const [x, y] = arrows[event.key];
				const step = event.shiftKey ? 10 : 1;
				dispatch({ type: 'UPDATE_ELEMENT', payload: { id: element.id, changes: { x: element.x + x * step, y: element.y + y * step } } });
			}
		};
		document.addEventListener('keydown', handleKeyDown);
		return () => document.removeEventListener('keydown', handleKeyDown);
	}, [elements, selectedElementId, dispatch, undo, redo]);
}
