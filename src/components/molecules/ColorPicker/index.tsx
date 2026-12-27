/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { HighlightColor } from '@/types/design-tokens';
import { getColorLabel } from '@/utils/colors';
import './ColorPicker.scss';

type ColorPickerProps<Color> = {
	label: string;
	colors: Color[];
	value: Color;
	onChange: (color: Color) => void;
};

/** Also takes colour schemes, which are highlight colours with an accent. */
export function ColorPicker<Color extends HighlightColor>({ label, colors, value, onChange }: ColorPickerProps<Color>) {
	return (
		<div className="color-picker" role="radiogroup" aria-label={label}>
			{colors.map(color => (
				<label key={color.name} title={getColorLabel(color.name)} style={{ background: color.backgroundColor }}>
					<input
						type="radio"
						name={label}
						value={color.name}
						checked={value.name === color.name}
						onChange={() => onChange(color)}
						aria-label={getColorLabel(color.name)}
					/>
				</label>
			))}
		</div>
	);
}
