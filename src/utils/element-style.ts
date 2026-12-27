/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { CSSProperties } from 'react';
import type { TemplateElement, TemplateElementType } from '@/types/template';

const layers: Record<TemplateElementType, number> = { logo: 20, arrow: 20, heading: 15, text: 15, pictogram: 10, image: 8 };

export const getLayer = (element: TemplateElement) => element.layer ?? layers[element.type];

export function frontToBack(elements: TemplateElement[]) {
	return [...elements].reverse().sort((first, second) => getLayer(second) - getLayer(first));
}

/** Position of an element on the canvas */
export function getElementStyle(element: TemplateElement): CSSProperties {
	return {
		position: 'absolute',
		left: element.x,
		top: element.y,
		width: 'fit-content',
		zIndex: getLayer(element),
		...(element.type === 'logo' && { transform: 'rotate(-13deg)', transformOrigin: 'top left' }),
		...(element.type === 'image' && element.rotation && { transform: `rotate(${element.rotation}deg)` }),
	};
}
