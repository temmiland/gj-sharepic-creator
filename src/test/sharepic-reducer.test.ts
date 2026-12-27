/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { describe, it, expect } from 'vitest';
import { sharepicTemplates } from '@/constants/templates';
import { colorSets, highlightColors } from '@/constants/colors';
import { backgroundPositions } from '@/constants/background-positions';
import { sharePicReducer, type SharePicAction } from '@/context/sharepic-reducer';
import { createHistory, historyReducer } from '@/context/history-reducer';
import type { SharePicState } from '@/types/sharepic-state';
import { templateToState } from '@/utils/template-state';
import { generateUUID } from '@/utils/uuid';
import { frontToBack } from '@/utils/element-style';
import { snapAxis } from '@/utils/snap';
import type { TemplateElement } from '@/types/template';

const baseState: SharePicState = templateToState(sharepicTemplates[0]);

describe('sharePicReducer', () => {
	it('LOAD_TEMPLATE replaces state entirely', () => {
		const newState = templateToState(sharepicTemplates[1]);
		const result = sharePicReducer(baseState, { type: 'LOAD_TEMPLATE', payload: newState });
		expect(result.templateId).toBe(newState.templateId);
		expect(result.templateName).toBe(newState.templateName);
	});

	it('SET_TEMPLATE_NAME updates templateName only', () => {
		const result = sharePicReducer(baseState, { type: 'SET_TEMPLATE_NAME', payload: 'Neuer Name' });
		expect(result.templateName).toBe('Neuer Name');
		expect(result.elements).toBe(baseState.elements);
	});

	it('SET_COLOR_SET updates colorSet only', () => {
		const newColorSet = colorSets[1];
		const result = sharePicReducer(baseState, { type: 'SET_COLOR_SET', payload: newColorSet });
		expect(result.colorSet).toEqual(newColorSet);
		expect(result.elements).toBe(baseState.elements);
	});

	it('SET_HIGHLIGHT_COLOR updates highlightColor only', () => {
		const newHighlight = highlightColors[1];
		const result = sharePicReducer(baseState, { type: 'SET_HIGHLIGHT_COLOR', payload: newHighlight });
		expect(result.highlightColor).toEqual(newHighlight);
	});

	it('SET_BACKGROUND_IMAGE sets image and uploaded flag', () => {
		const result = sharePicReducer(baseState, { type: 'SET_BACKGROUND_IMAGE', payload: 'data:image/png;base64,abc', uploaded: true });
		expect(result.backgroundImage).toBe('data:image/png;base64,abc');
		expect(result.backgroundImageUploaded).toBe(true);
	});

	it('SET_BACKGROUND_IMAGE with null clears image', () => {
		const stateWithImage = { ...baseState, backgroundImage: 'url', backgroundImageUploaded: true };
		const result = sharePicReducer(stateWithImage, { type: 'SET_BACKGROUND_IMAGE', payload: null });
		expect(result.backgroundImage).toBeNull();
		expect(result.backgroundImageUploaded).toBe(false);
	});

	it('SET_BACKGROUND_IMAGE can bring a matching colour scheme', () => {
		const result = sharePicReducer(baseState, { type: 'SET_BACKGROUND_IMAGE', payload: 'url', colorSet: colorSets[5] });
		expect(result.colorSet).toBe(colorSets[5]);
	});

	it('SET_BACKGROUND_POSITION updates position', () => {
		const pos = backgroundPositions[1];
		const result = sharePicReducer(baseState, { type: 'SET_BACKGROUND_POSITION', payload: pos });
		expect(result.backgroundPosition).toEqual(pos);
	});

	it('SET_BACKGROUND_BLUR updates blur value', () => {
		const result = sharePicReducer(baseState, { type: 'SET_BACKGROUND_BLUR', payload: 8 });
		expect(result.backgroundBlur).toBe(8);
	});

	it('SET_BACKGROUND_BRIGHTNESS updates brightness value', () => {
		const result = sharePicReducer(baseState, { type: 'SET_BACKGROUND_BRIGHTNESS', payload: 50 });
		expect(result.backgroundBrightness).toBe(50);
	});

	it('ADD_ELEMENT appends a new element', () => {
		const newElement: TemplateElement = {
			type: 'heading',
			id: generateUUID(),
			visible: true,
			x: 0,
			y: 0,
			content: ['Test'],
			fontSize: 2,
			width: 300,
		};
		const result = sharePicReducer(baseState, { type: 'ADD_ELEMENT', payload: newElement });
		expect(result.elements).toHaveLength(baseState.elements.length + 1);
		expect(result.elements[result.elements.length - 1]).toEqual(newElement);
	});

	it('REMOVE_ELEMENT removes the element by id', () => {
		const elementToRemove = baseState.elements[0];
		const result = sharePicReducer(baseState, { type: 'REMOVE_ELEMENT', payload: elementToRemove.id });
		expect(result.elements).toHaveLength(baseState.elements.length - 1);
		expect(result.elements.find(el => el.id === elementToRemove.id)).toBeUndefined();
	});

	it('REMOVE_ELEMENT clears selectedElementId when removed element was selected', () => {
		const elementId = baseState.elements[0].id;
		const stateWithSelection = { ...baseState, selectedElementId: elementId };
		const result = sharePicReducer(stateWithSelection, { type: 'REMOVE_ELEMENT', payload: elementId });
		expect(result.selectedElementId).toBeNull();
	});

	it('REMOVE_ELEMENT keeps selectedElementId when a different element is removed', () => {
		const [first, second] = baseState.elements;
		if (!second) return; // skip if only 1 element
		const stateWithSelection = { ...baseState, selectedElementId: second.id };
		const result = sharePicReducer(stateWithSelection, { type: 'REMOVE_ELEMENT', payload: first.id });
		expect(result.selectedElementId).toBe(second.id);
	});

	it('UPDATE_ELEMENT merges changes into the target element', () => {
		const target = baseState.elements[0];
		const result = sharePicReducer(baseState, {
			type: 'UPDATE_ELEMENT',
			payload: { id: target.id, changes: { x: 99, y: 77 } },
		});
		const updated = result.elements.find(el => el.id === target.id)!;
		expect(updated.x).toBe(99);
		expect(updated.y).toBe(77);
		// other elements unchanged
		expect(result.elements.filter(el => el.id !== target.id)).toEqual(
			baseState.elements.filter(el => el.id !== target.id)
		);
	});

	it('SELECT_ELEMENT sets selectedElementId', () => {
		const id = baseState.elements[0].id;
		const result = sharePicReducer(baseState, { type: 'SELECT_ELEMENT', payload: id });
		expect(result.selectedElementId).toBe(id);
	});

	it('SELECT_ELEMENT with null clears selection', () => {
		const stateWithSelection = { ...baseState, selectedElementId: baseState.elements[0].id };
		const result = sharePicReducer(stateWithSelection, { type: 'SELECT_ELEMENT', payload: null });
		expect(result.selectedElementId).toBeNull();
	});
});

describe('historyReducer', () => {
	const [first, second] = baseState.elements;
	const move = (id: string, x: number): SharePicAction => ({ type: 'UPDATE_ELEMENT', payload: { id, changes: { x } } });
	const run = (...actions: Parameters<typeof historyReducer>[1][]) => actions.reduce(historyReducer, createHistory(baseState));

	it('moves across element types and restores the original stack on undo', () => {
		const ordered = frontToBack(baseState.elements);
		const last = ordered[ordered.length - 1];
		const history = run({ type: 'MOVE_LAYER', payload: { id: last.id, target: ordered[0].id } });
		expect(frontToBack(history.present.elements).map(element => element.id)).toEqual([last.id, ...ordered.slice(0, -1).map(element => element.id)]);
		expect(historyReducer(history, { type: 'UNDO' }).present).toBe(baseState);
	});

	it('ignores edits, reordering and removal while locked', () => {
		const locked = run({ type: 'TOGGLE_LOCK', payload: first.id });
		expect(historyReducer(locked, move(first.id, 100))).toBe(locked);
		expect(historyReducer(locked, { type: 'MOVE_LAYER', payload: { id: first.id, target: second.id } })).toBe(locked);
		expect(historyReducer(locked, { type: 'REMOVE_ELEMENT', payload: first.id })).toBe(locked);
	});

	it('aligns edges and centers only within the tolerance', () => {
		expect(snapAxis(4, 100, 360, 5)).toEqual({ position: 0, guide: 0 });
		expect(snapAxis(128, 100, 360, 5)).toEqual({ position: 130, guide: 180 });
		expect(snapAxis(539, 100, 640, 5)).toEqual({ position: 540, guide: 640 });
		expect(snapAxis(120, 100, 360, 5)).toEqual({ position: 120, guide: null });
	});

	it('merges a running change into one step', () => {
		const history = run(move(first.id, 1), move(first.id, 2), move(first.id, 3));
		expect(history.past).toHaveLength(1);
		expect(historyReducer(history, { type: 'UNDO' }).present).toBe(baseState);
	});

	it('starts a new step for another element or after selecting', () => {
		expect(run(move(first.id, 1), move(second.id, 1)).past).toHaveLength(2);
		expect(run(move(first.id, 1), { type: 'SELECT_ELEMENT', payload: null }, move(first.id, 2)).past).toHaveLength(2);
	});

	it('redoes an undone step until something else changes', () => {
		const undone = run(move(first.id, 1), { type: 'UNDO' });
		expect(historyReducer(undone, { type: 'REDO' }).present.elements[0].x).toBe(1);
		expect(historyReducer(undone, move(second.id, 1)).future).toEqual([]);
	});

	it('ignores undo and redo without steps', () => {
		const history = createHistory(baseState);
		expect(historyReducer(history, { type: 'UNDO' })).toBe(history);
		expect(historyReducer(history, { type: 'REDO' })).toBe(history);
	});

	it('forgets everything when a shared template is loaded', () => {
		expect(run(move(first.id, 1), { type: 'LOAD_TEMPLATE', payload: baseState }).past).toEqual([]);
	});

	it('keeps 50 steps', () => {
		const actions = Array.from({ length: 60 }, (_, index) => move(index % 2 ? first.id : second.id, index));
		expect(run(...actions).past).toHaveLength(50);
	});
});
