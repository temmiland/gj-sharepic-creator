/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { createContext } from 'react';
import type { CanvasConfig } from '@/constants/canvas';
import type { SharePicState } from '@/types/sharepic-state';
import type { SharePicTemplate } from '@/types/template';
import type { SharePicAction } from './sharepic-reducer';

export interface SharePicContextValue {
	state: SharePicState;
	dispatch: (action: SharePicAction) => void;
	canvasConfig: CanvasConfig;
	canUndo: boolean;
	canRedo: boolean;
	undo: () => void;
	redo: () => void;
	customTemplates: SharePicTemplate[];
	/** Throws if the browser storage is full. */
	saveCustomTemplate: (template: SharePicTemplate) => void;
	removeCustomTemplate: (id: string) => void;
}

export const SharePicContext = createContext<SharePicContextValue | null>(null);
