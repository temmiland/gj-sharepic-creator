/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import './RangeInput.scss';

type RangeInputProps = {
	label: string;
	value: number;
	min: number;
	max: number;
	step?: number;
	display?: string;
	onChange: (value: number) => void;
};

export function RangeInput({ label, value, min, max, step = 1, display = String(Math.round(value)), onChange }: RangeInputProps) {
	return (
		<label className="field range-input">
			{/* No <output>: the label would name it instead of the slider */}
			<span>{label}</span><span className="range-input__value" aria-hidden="true">{display}</span>
			<input type="range" min={min} max={max} step={step} value={value} aria-valuetext={display} onChange={event => onChange(Number(event.target.value))} />
		</label>
	);
}
