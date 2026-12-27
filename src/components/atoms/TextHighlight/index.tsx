/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useLayoutEffect, useRef, useState } from 'react';

type Box = { top: number; left: number; width: number; height: number };

const PADDING = 4;

/**
 * Finds one box per line, as high as the line itself. The result is in layout pixels,
 * while the browser reports positions on screen, which depend on the zoom.
 */
function measureLines(text: HTMLElement, paragraph: HTMLElement): Box[] {
	const origin = paragraph.getBoundingClientRect();
	const zoom = origin.width / paragraph.offsetWidth || 1;
	const height = parseFloat(getComputedStyle(paragraph).lineHeight);

	// Nested formatting splits a line into several parts
	const lines: DOMRect[][] = [];
	for (const rect of text.getClientRects()) {
		if (!rect.width) continue;
		const line = lines.find(([first]) => Math.abs(first.top - rect.top) < rect.height / 2);
		if (line) line.push(rect);
		else lines.push([rect]);
	}

	return lines.map(rects => {
		const top = Math.min(...rects.map(rect => rect.top));
		const bottom = Math.max(...rects.map(rect => rect.bottom));
		const left = Math.min(...rects.map(rect => rect.left));
		const right = Math.max(...rects.map(rect => rect.right));
		return {
			top: ((top + bottom) / 2 - origin.top) / zoom - height / 2,
			left: (left - origin.left) / zoom,
			width: (right - left) / zoom,
			height,
		};
	});
}

type TextHighlightProps = {
	background: string;
	color: string;
	/** Unformatted text, measured again when it changes */
	source: string;
	children: React.ReactNode;
};

/** Text with a coloured box behind every line. Must be inside a positioned paragraph. */
export function TextHighlight({ background, color, source, children }: TextHighlightProps) {
	const text = useRef<HTMLSpanElement>(null);
	const [boxes, setBoxes] = useState<Box[]>([]);

	useLayoutEffect(() => {
		const paragraph = text.current!.closest('p')!;
		const measure = () => {
			const lines = measureLines(text.current!, paragraph);
			// Nothing to measure while hidden, the last result stays valid
			if (lines.length) setBoxes(lines);
		};
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(paragraph);
		const canvas = paragraph.closest('.sharepic-canvas');
		if (canvas) observer.observe(canvas);
		return () => observer.disconnect();
	}, [source]);

	return (
		<>
			{boxes.map(({ top, left, width, height }, index) => (
				<span
					key={index}
					aria-hidden
					style={{
						position: 'absolute',
						top,
						left: left - PADDING,
						// The padding of the text only counts on its last line
						width: width + PADDING * (index < boxes.length - 1 ? 2 : 1),
						height,
						background,
						zIndex: -1,
						pointerEvents: 'none',
					}}
				/>
			))}
			<span ref={text} style={{ color, paddingRight: PADDING }}>{children}</span>
		</>
	);
}
