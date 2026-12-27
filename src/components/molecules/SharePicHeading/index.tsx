/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { HeadingLine } from '@/components/atoms/HeadingLine';
import { BLACK, WHITE } from '@/constants/colors';
import type { ColorSet, HighlightColor } from '@/types/design-tokens';
import type { HeadingElement } from '@/types/template';
import { getTextColor } from '@/utils/colors';
import { parseHeadingLine } from '@/utils/heading-segments';

type SharePicHeadingProps = {
	element: HeadingElement;
	colorSet: ColorSet;
	highlightColor: HighlightColor;
};

export function SharePicHeading({ element: { content, fontSize, plain, lineGap = 0 }, colorSet, highlightColor }: SharePicHeadingProps) {
	// The box contrasts with the canvas, on white it is black
	const box = colorSet.backgroundColor === WHITE ? BLACK : WHITE;
	const normal = plain
		? { color: getTextColor(colorSet.backgroundColor), background: 'none' }
		: { color: getTextColor(box), background: box };
	const highlight = { color: getTextColor(highlightColor.backgroundColor), background: highlightColor.backgroundColor };

	return content.map(parseHeadingLine).filter(segments => segments.length).map((segments, index) => (
		<HeadingLine
			key={index}
			fontSize={fontSize}
			gap={index ? lineGap : 0}
			segments={segments.map(({ text, highlighted }) => ({ text, ...(highlighted ? highlight : normal) }))}
		/>
	));
}
