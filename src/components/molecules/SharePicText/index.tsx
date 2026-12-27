/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { TextHighlight } from '@/components/atoms/TextHighlight';
import { LIGHT_GREEN } from '@/constants/colors';
import { TEXT_DEFAULTS } from '@/constants/text';
import type { ColorSet, HighlightColor } from '@/types/design-tokens';
import type { TextElement } from '@/types/template';
import { getTextColor } from '@/utils/colors';
import { parseRichText, type RichTextNode } from '@/utils/rich-text';
import './SharePicText.scss';

type SharePicTextProps = {
	element: TextElement;
	colorSet: ColorSet;
	highlightColor: HighlightColor;
};

export function SharePicText({ element, colorSet, highlightColor }: SharePicTextProps) {
	const {
		content,
		fontSize = TEXT_DEFAULTS.fontSize,
		lineHeight = TEXT_DEFAULTS.lineHeight,
		paragraphGap = TEXT_DEFAULTS.paragraphGap,
	} = element;
	const textColor = getTextColor(colorSet.backgroundColor);
	// Light green would be too close to the brand colours, so the box takes the text colour there
	const accent = { background: colorSet.accentColor === LIGHT_GREEN ? textColor : colorSet.accentColor, color: getTextColor(textColor) };
	const highlight = { background: highlightColor.backgroundColor, color: getTextColor(highlightColor.backgroundColor) };

	const renderNode = (node: RichTextNode, key: number): React.ReactNode => {
		if (typeof node === 'string') return node;
		const children = node.children.map(renderNode);
		switch (node.style) {
			case 'bold': return <strong key={key}>{children}</strong>;
			case 'italic': return <em key={key}>{children}</em>;
			case 'strike': return <del key={key}>{children}</del>;
			case 'accent': return <TextHighlight key={key} {...accent} source={node.source}>{children}</TextHighlight>;
			case 'highlight': return <TextHighlight key={key} {...highlight} source={node.source}>{children}</TextHighlight>;
		}
	};

	return (
		<div className="sharepic-text">
			{content.filter(line => line).map((line, index) => (
				// The space above the first paragraph is fixed, so the text stays in place
				<p key={index} style={{ fontSize: `${fontSize}rem`, lineHeight, margin: `${index ? paragraphGap : 1}em 0 0`, color: textColor }}>
					{parseRichText(line).map(renderNode)}
				</p>
			))}
		</div>
	);
}
