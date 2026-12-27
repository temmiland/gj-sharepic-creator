/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { SharePicState } from '@/types/sharepic-state';
import { sharePicReducer, type SharePicAction } from './sharepic-reducer';

const MAX_STEPS = 50;

export interface History {
	past: SharePicState[];
	present: SharePicState;
	future: SharePicState[];
	/** Identifies the running change, so dragging or typing becomes a single step */
	changeKey: string | null;
}

export type HistoryAction = SharePicAction | { type: 'UNDO' } | { type: 'REDO' };

export const createHistory = (present: SharePicState): History => ({ past: [], present, future: [], changeKey: null });

/** Changes with the same key in a row are merged. Null always starts a new step. */
function getChangeKey(action: SharePicAction): string | null {
	switch (action.type) {
		case 'UPDATE_ELEMENT': {
			const { id, changes } = action.payload;
			return 'visible' in changes ? null : `${id}:${Object.keys(changes).join(',')}`;
		}
		case 'SET_TEMPLATE_NAME':
		case 'SET_BACKGROUND_BLUR':
		case 'SET_BACKGROUND_BRIGHTNESS':
			return action.type;
		default:
			return null;
	}
}

export function historyReducer(history: History, action: HistoryAction): History {
	const { past, present, future } = history;

	if (action.type === 'UNDO') {
		if (!past.length) return history;
		return { past: past.slice(0, -1), present: past[past.length - 1], future: [present, ...future], changeKey: null };
	}
	if (action.type === 'REDO') {
		if (!future.length) return history;
		return { past: [...past, present], present: future[0], future: future.slice(1), changeKey: null };
	}

	const next = sharePicReducer(present, action);
	if (next === present) return history;
	if (action.type === 'LOAD_TEMPLATE') return createHistory(next);
	if (action.type === 'SELECT_ELEMENT') return { ...history, present: next, changeKey: null };

	const changeKey = getChangeKey(action);
	if (changeKey && changeKey === history.changeKey) return { ...history, present: next, future: [] };
	return { past: [...past.slice(1 - MAX_STEPS), present], present: next, future: [], changeKey };
}
