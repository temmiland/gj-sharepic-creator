/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { ColorSet, HighlightColor } from '@/types/design-tokens';
import { colorSets } from '@/constants/colors';
import { H1 } from '@/components/atoms/H1';
import { parseHeadingLine } from '@/utils/heading-segments';
import "./SharePicHeading.scss";

type SharePicHeadingProps = {
	multiLineText: string[];
	colorSet: ColorSet;
	highlightColor: HighlightColor;
	fontSize: number;
	plain?: boolean;
	lineGap?: number;
};

function getColors(colorSet: ColorSet, highlightColor: HighlightColor) {
	const baseFontColor = colorSet.name === 'White'
		? colorSets.find(cS => cS.name === 'White')?.backgroundColor ?? '#ffffff'
		: colorSets.find(cS => cS.name === 'Black')?.backgroundColor ?? '#000000';

	const baseBg = colorSet.name === 'White'
		? colorSets.find(cS => cS.name === 'Black')?.backgroundColor ?? '#000000'
		: colorSets.find(cS => cS.name === 'White')?.backgroundColor ?? '#ffffff';

	const highlightFontColor = highlightColor.name === 'Black'
		? colorSets.find(cS => cS.name === 'White')?.backgroundColor ?? '#ffffff'
		: colorSets.find(cS => cS.name === 'Black')?.backgroundColor ?? '#000000';

	return { baseFontColor, baseBg, highlightFontColor };
}

export function SharePicHeading({ multiLineText, colorSet, highlightColor, fontSize, plain = false, lineGap = 0 }: SharePicHeadingProps) {
	const { baseFontColor, baseBg, highlightFontColor } = getColors(colorSet, highlightColor);
	const plainColor = colorSet.name === 'Black' ? '#ffffff' : '#000000';

	return (
		<div className="heading">
			{multiLineText.map(parseHeadingLine).filter(segments => segments.length).map((segments, index) => (
				<H1
					key={index}
					fontSize={fontSize}
					gap={index ? lineGap : 0}
					segments={segments.map(({ text, highlighted }) => ({
						text,
						color: highlighted ? highlightFontColor : plain ? plainColor : baseFontColor,
						background: highlighted ? highlightColor.backgroundColor : plain ? 'none' : baseBg,
					}))}
				/>
			))}
		</div>
	);
}
