/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

export type TemplateType = 'sharepic' | 'overlay';

export type TemplateElementType = 'heading' | 'text' | 'logo' | 'arrow' | 'pictogram' | 'image';

export interface TemplateElementBase {
	id: string;
	type: TemplateElementType;
	x: number;
	y: number;
	visible: boolean;
	locked?: boolean;
	layer?: number;
}

export interface HeadingElement extends TemplateElementBase {
	type: 'heading';
	content: string[];
	fontSize: number;
	width: number;
	/** Text without the box behind it. Highlighted parts keep theirs. */
	plain?: boolean;
	/** Space between the lines in px, 0 when missing */
	lineGap?: number;
}

export interface TextElement extends TemplateElementBase {
	type: 'text';
	content: string[];
	width: number;
	/** In rem, 1.4 when missing */
	fontSize?: number;
	/** Relative to the font size, 1.6 when missing */
	lineHeight?: number;
	/** Space between paragraphs relative to the font size, 1 when missing */
	paragraphGap?: number;
}

export interface LogoElement extends TemplateElementBase {
	type: 'logo';
	localGroup: string;
}

export interface ArrowElement extends TemplateElementBase {
	type: 'arrow';
	size: number;
}

export interface PictogramElement extends TemplateElementBase {
	type: 'pictogram';
	pictogramName: string;
	size: number;
}

export interface ImageElement extends TemplateElementBase {
	type: 'image';
	/** data URL (base64) or object URL – stored as data URL for JSON persistence */
	src: string;
	width: number;
	height: number;
	opacity: number;
	rotation: number;
}

export type TemplateElement =
	| HeadingElement
	| TextElement
	| LogoElement
	| ArrowElement
	| PictogramElement
	| ImageElement;

export interface SharePicTemplate {
	id: string;
	name: string;
	version: number;
	templateType: TemplateType;
	canvas: {
		width: number;
		height: number;
		colorSetName: string;
		highlightColorName: string;
		backgroundImage: string | null;
		backgroundPositionValue: string;
		backgroundBlur: number;
		backgroundBrightness: number;
	};
	elements: TemplateElement[];
}

/** Props of the form for one element type */
export type ElementEditorProps<Element extends TemplateElement> = {
	element: Element;
	onChange: (changes: Partial<Element>) => void;
};
