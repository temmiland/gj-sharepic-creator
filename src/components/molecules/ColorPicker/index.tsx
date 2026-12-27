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
import { getColorLabel } from '@/utils/color-labels';
import './ColorPicker.scss';

type ColorPickerProps = {
	legend: string;
	colors: HighlightColor[] | ColorSet[];
	color: HighlightColor | ColorSet;
	handleColor: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

export function ColorPicker({ legend, colors, color, handleColor }: ColorPickerProps) {
	return (
		<div className="color-picker" role="radiogroup" aria-label={legend}>
			{colors.map(c => (
				<label key={c.name} title={getColorLabel(c.name)} style={{ background: c.backgroundColor }}>
					<input
						type="radio"
						name={legend}
						value={c.name}
						checked={color.name === c.name}
						onChange={handleColor}
						aria-label={getColorLabel(c.name)}
					/>
				</label>
			))}
		</div>
	);
}
