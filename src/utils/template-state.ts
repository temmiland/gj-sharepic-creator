/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { backgroundPositions } from '@/constants/background-positions';
import { SHAREPIC_CANVAS_CONFIG, type CanvasConfig } from '@/constants/canvas';
import { colorSets, highlightColors } from '@/constants/colors';
import type { SharePicState } from '@/types/sharepic-state';
import type { SharePicTemplate } from '@/types/template';

export function templateToState({ id, name, version, canvas, elements }: SharePicTemplate): SharePicState {
	return {
		templateId: id,
		templateName: name,
		colorSet: colorSets.find(color => color.name === canvas.colorSetName) ?? colorSets[0],
		highlightColor: highlightColors.find(color => color.name === canvas.highlightColorName) ?? highlightColors[0],
		backgroundImage: canvas.backgroundImage,
		backgroundImageUploaded: !!canvas.backgroundImage?.startsWith('data:'),
		backgroundPosition: backgroundPositions.find(position => position.value === canvas.backgroundPositionValue) ?? backgroundPositions[0],
		// Old templates store the blur in rem (up to 2) instead of px
		backgroundBlur: version === 1 && canvas.backgroundBlur > 0 && canvas.backgroundBlur <= 2 ? Math.round(canvas.backgroundBlur * 16) : canvas.backgroundBlur,
		backgroundBrightness: canvas.backgroundBrightness,
		elements: structuredClone(elements),
		selectedElementId: null,
	};
}

export function stateToTemplate(state: SharePicState, { width, height, templateType }: CanvasConfig = SHAREPIC_CANVAS_CONFIG): SharePicTemplate {
	return {
		id: state.templateId,
		name: state.templateName,
		version: 2,
		templateType,
		canvas: {
			width,
			height,
			colorSetName: state.colorSet.name,
			highlightColorName: state.highlightColor.name,
			backgroundImage: state.backgroundImage,
			backgroundPositionValue: state.backgroundPosition.value,
			backgroundBlur: state.backgroundBlur,
			backgroundBrightness: state.backgroundBrightness,
		},
		elements: structuredClone(state.elements),
	};
}
