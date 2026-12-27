/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useCallback, useMemo, useReducer, type ReactNode } from 'react';
import { SHAREPIC_CANVAS_CONFIG, type CanvasConfig } from '@/constants/canvas';
import { useCustomTemplates } from '@/hooks/useCustomTemplates';
import { useEditorShortcuts } from '@/hooks/useEditorShortcuts';
import type { SharePicTemplate } from '@/types/template';
import { templateToState } from '@/utils/template-state';
import { createHistory, historyReducer } from './history-reducer';
import { SharePicContext } from './sharepic-context';

type SharePicProviderProps = {
	children: ReactNode;
	canvasConfig?: CanvasConfig;
	/** Only read on the first render */
	initialTemplate: SharePicTemplate;
};

export function SharePicProvider({ children, canvasConfig = SHAREPIC_CANVAS_CONFIG, initialTemplate }: SharePicProviderProps) {
	const [history, dispatch] = useReducer(historyReducer, initialTemplate, template => createHistory(templateToState(template)));
	const { customTemplates, saveCustomTemplate, removeCustomTemplate } = useCustomTemplates();
	const undo = useCallback(() => dispatch({ type: 'UNDO' }), []);
	const redo = useCallback(() => dispatch({ type: 'REDO' }), []);
	const state = history.present;
	const canUndo = history.past.length > 0;
	const canRedo = history.future.length > 0;

	useEditorShortcuts({ state, dispatch, undo, redo });

	const value = useMemo(
		() => ({ state, dispatch, canvasConfig, canUndo, canRedo, undo, redo, customTemplates, saveCustomTemplate, removeCustomTemplate }),
		[state, canvasConfig, canUndo, canRedo, undo, redo, customTemplates, saveCustomTemplate, removeCustomTemplate],
	);

	return <SharePicContext.Provider value={value}>{children}</SharePicContext.Provider>;
}
