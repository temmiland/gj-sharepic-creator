/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { TemplateType } from '@/types/template';

export interface CanvasConfig {
	width: number;
	height: number;
	transparentBackground: boolean;
	templateType: TemplateType;
}

export const SHAREPIC_CANVAS_CONFIG: CanvasConfig = {
	width: 360,
	height: 450,
	transparentBackground: false,
	templateType: 'sharepic',
};

export const STORY_CANVAS_CONFIG: CanvasConfig = {
	width: 360,
	height: 640,
	transparentBackground: true,
	templateType: 'overlay',
};

export const getCanvasConfig = (type: TemplateType) => type === 'overlay' ? STORY_CANVAS_CONFIG : SHAREPIC_CANVAS_CONFIG;
