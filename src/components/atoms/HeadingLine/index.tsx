/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import './HeadingLine.scss';

type HeadingLineProps = {
	fontSize: number;
	/** Space above the line in px */
	gap: number;
	segments: { text: string; color: string; background: string }[];
};

/** Every segment paints its own full-height box, so no colour shows through behind it. */
export function HeadingLine({ fontSize, gap, segments }: HeadingLineProps) {
	return (
		// Whole pixels keep hairlines from appearing between the lines
		<div className="heading-line" style={{ fontSize: `${fontSize * 10}px`, lineHeight: `${Math.round(fontSize * 11)}px`, marginTop: gap }}>
			{segments.map(({ text, color, background }, index) => (
				<span key={index} style={{ color, background }}>{text}</span>
			))}
		</div>
	);
}
