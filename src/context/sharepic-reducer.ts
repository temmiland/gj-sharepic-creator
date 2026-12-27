/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { BackgroundPosition, ColorSet, HighlightColor } from '@/types/design-tokens';
import type { SharePicState } from '@/types/sharepic-state';
import type { TemplateElement } from '@/types/template';
import { frontToBack, getLayer } from '@/utils/element-style';

export type SharePicAction =
	/** Starts over without history */
	| { type: 'LOAD_TEMPLATE'; payload: SharePicState }
	/** Can be undone */
	| { type: 'SWITCH_TEMPLATE'; payload: SharePicState }
	| { type: 'SET_TEMPLATE_NAME'; payload: string }
	| { type: 'SET_COLOR_SET'; payload: ColorSet }
	| { type: 'SET_HIGHLIGHT_COLOR'; payload: HighlightColor }
	/** With a colour scheme that suits the image, so one undo reverts both */
	| { type: 'SET_BACKGROUND_IMAGE'; payload: string | null; uploaded?: boolean; colorSet?: ColorSet }
	| { type: 'SET_BACKGROUND_POSITION'; payload: BackgroundPosition }
	| { type: 'SET_BACKGROUND_BLUR'; payload: number }
	| { type: 'SET_BACKGROUND_BRIGHTNESS'; payload: number }
	| { type: 'UPDATE_ELEMENT'; payload: { id: string; changes: Partial<TemplateElement> } }
	| { type: 'ADD_ELEMENT'; payload: TemplateElement }
	| { type: 'TOGGLE_LOCK'; payload: string }
	| { type: 'MOVE_LAYER'; payload: { id: string; target: string } }
	| { type: 'REMOVE_ELEMENT'; payload: string }
	| { type: 'SELECT_ELEMENT'; payload: string | null };

export function sharePicReducer(state: SharePicState, action: SharePicAction): SharePicState {
	switch (action.type) {
		case 'SWITCH_TEMPLATE':
		case 'LOAD_TEMPLATE':
			return action.payload;
		case 'SET_TEMPLATE_NAME':
			return { ...state, templateName: action.payload };
		case 'SET_COLOR_SET':
			return { ...state, colorSet: action.payload };
		case 'SET_HIGHLIGHT_COLOR':
			return { ...state, highlightColor: action.payload };
		case 'SET_BACKGROUND_IMAGE':
			return {
				...state,
				backgroundImage: action.payload,
				backgroundImageUploaded: !!action.uploaded,
				colorSet: action.colorSet ?? state.colorSet,
			};
		case 'SET_BACKGROUND_POSITION':
			return { ...state, backgroundPosition: action.payload };
		case 'SET_BACKGROUND_BLUR':
			return { ...state, backgroundBlur: action.payload };
		case 'SET_BACKGROUND_BRIGHTNESS':
			return { ...state, backgroundBrightness: action.payload };
		case 'UPDATE_ELEMENT': {
			const { id, changes } = action.payload;
			if (!state.elements.some(element => element.id === id && !element.locked)) return state;
			return { ...state, elements: state.elements.map(element => element.id === id ? { ...element, ...changes } as TemplateElement : element) };
		}
		case 'TOGGLE_LOCK':
			return { ...state, elements: state.elements.map(element => element.id === action.payload ? { ...element, locked: !element.locked } : element) };
		case 'MOVE_LAYER': {
			const ordered = frontToBack(state.elements);
			const from = ordered.findIndex(element => element.id === action.payload.id);
			const to = ordered.findIndex(element => element.id === action.payload.target);
			if (from < 0 || to < 0 || from === to || ordered[from].locked) return state;
			ordered.splice(to, 0, ...ordered.splice(from, 1));
			const positions = new Map(ordered.map((element, index) => [element.id, ordered.length + 1 - index]));
			return { ...state, elements: state.elements.map(element => ({ ...element, layer: positions.get(element.id) })) };
		}
		case 'ADD_ELEMENT': {
			const top = state.elements.reduce((highest, element) => Math.max(highest, getLayer(element)), 1);
			const element = state.elements.some(item => item.layer !== undefined) ? { ...action.payload, layer: top + 1 } : action.payload;
			return { ...state, elements: [...state.elements, element], selectedElementId: element.id };
		}
		case 'REMOVE_ELEMENT':
			if (!state.elements.some(element => element.id === action.payload && !element.locked)) return state;
			return {
				...state,
				elements: state.elements.filter(element => element.id !== action.payload),
				selectedElementId: state.selectedElementId === action.payload ? null : state.selectedElementId,
			};
		case 'SELECT_ELEMENT':
			return { ...state, selectedElementId: action.payload };
	}
}
