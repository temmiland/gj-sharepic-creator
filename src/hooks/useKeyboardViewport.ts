/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useEffect, type RefObject } from 'react';

/** Smaller changes are browser bars sliding in and out, not a keyboard */
const MIN_KEYBOARD_HEIGHT = 100;
const FIELDS = 'textarea, input[type="text"], input[type="number"]';
/** Space between the field and the edge of the panel */
const MARGIN = 8;

/**
 * Fits the editor into the space above the on-screen keyboard while typing.
 * iOS lays the keyboard over the page without resizing it, so its height is only known from the visual viewport.
 * Sets the class editor--typing and the position as CSS variables, the layout is in EditorWorkspace.scss.
 */
export function useKeyboardViewport(workspace: RefObject<HTMLDivElement | null>) {
	useEffect(() => {
		const viewport = window.visualViewport;
		const root = workspace.current;
		if (!root || !viewport) return;
		let frame = 0;
		// Height without a keyboard. Android also shrinks the window, so it has to be remembered.
		let fullHeight = viewport.height;

		const update = () => {
			const field = document.activeElement;
			const typing = field instanceof HTMLElement && root.contains(field) && field.matches(FIELDS);
			if (!typing) fullHeight = Math.max(viewport.height, window.innerHeight);
			// Zooming in also makes the visible part smaller
			const keyboardOpen = typing && viewport.scale === 1 && Math.max(fullHeight, window.innerHeight) - viewport.height > MIN_KEYBOARD_HEIGHT;
			root.classList.toggle('editor--typing', keyboardOpen);
			if (!keyboardOpen) return;
			root.style.setProperty('--keyboard-height', `${viewport.height}px`);
			root.style.setProperty('--keyboard-top', `${viewport.offsetTop}px`);
			scrollToField(field);
		};

		// The browser reports many steps while the keyboard slides in
		const schedule = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(update);
		};
		viewport.addEventListener('resize', schedule);
		viewport.addEventListener('scroll', schedule);
		root.addEventListener('focusin', schedule);
		root.addEventListener('focusout', schedule);
		return () => {
			cancelAnimationFrame(frame);
			viewport.removeEventListener('resize', schedule);
			viewport.removeEventListener('scroll', schedule);
			root.removeEventListener('focusin', schedule);
			root.removeEventListener('focusout', schedule);
		};
	}, [workspace]);
}

/** Shows the field with its label and buttons, or only the field if that is too high. */
function scrollToField(field: HTMLElement) {
	const panel = field.closest('.panel__content');
	if (!panel) return;
	const visible = panel.getBoundingClientRect();
	const group = field.closest('.wysiwyg-editor, .field')?.getBoundingClientRect();
	const target = group && group.height <= visible.height - MARGIN * 2 ? group : field.getBoundingClientRect();
	if (target.top < visible.top + MARGIN || target.bottom > visible.bottom - MARGIN) {
		panel.scrollTop += target.top - visible.top - MARGIN;
	}
}
