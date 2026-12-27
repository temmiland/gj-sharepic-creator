/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { BackgroundPosition, ColorSet, HighlightColor } from './design-tokens';
import type { TemplateElement } from './template';

/** The design being edited. Templates are converted to and from it, see utils/template-state. */
export interface SharePicState {
	templateId: string;
	templateName: string;
	colorSet: ColorSet;
	highlightColor: HighlightColor;
	backgroundImage: string | null;
	backgroundImageUploaded: boolean;
	backgroundPosition: BackgroundPosition;
	backgroundBlur: number;
	backgroundBrightness: number;
	elements: TemplateElement[];
	selectedElementId: string | null;
}
