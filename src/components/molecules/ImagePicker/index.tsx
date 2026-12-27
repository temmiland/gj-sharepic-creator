/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useId } from 'react';
import './ImagePicker.scss';

type ImagePickerProps<Option> = {
	label: string;
	options: Option[];
	isSelected: (option: Option) => boolean;
	onSelect: (option: Option) => void;
	/** Darker tiles, so white graphics stay visible */
	tinted?: boolean;
};

/** Visual grid to choose a pictogram or sticker. */
export function ImagePicker<Option extends { name: string; path: string }>({ label, options, isSelected, onSelect, tinted }: ImagePickerProps<Option>) {
	const groupName = useId();
	return (
		<div className={`image-picker${tinted ? ' image-picker--tinted' : ''}`} role="radiogroup" aria-label={label}>
			{options.map(option => (
				<label key={option.path} title={option.name}>
					<input type="radio" name={groupName} checked={isSelected(option)} onChange={() => onSelect(option)} aria-label={option.name} />
					<img src={option.path} alt="" loading="lazy" />
				</label>
			))}
		</div>
	);
}
