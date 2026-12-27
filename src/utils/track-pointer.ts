/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

/** Follows the pointer that started the event until it is released, also outside the element. */
export function trackPointer({ pointerId }: { pointerId: number }, onMove: (event: PointerEvent) => void, onEnd?: () => void): void {
	const move = (event: PointerEvent) => { if (event.pointerId === pointerId) onMove(event); };
	const stop = (event: Event) => {
		if ('pointerId' in event && event.pointerId !== pointerId) return;
		window.removeEventListener('pointermove', move);
		window.removeEventListener('pointerup', stop);
		window.removeEventListener('pointercancel', stop);
		window.removeEventListener('blur', stop);
		onEnd?.();
	};
	window.addEventListener('pointermove', move);
	window.addEventListener('pointerup', stop);
	window.addEventListener('pointercancel', stop);
	window.addEventListener('blur', stop);
}
