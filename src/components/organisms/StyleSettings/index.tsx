/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { RangeInput } from '@/components/atoms/RangeInput';
import { BackgroundImagePicker } from '@/components/molecules/BackgroundImagePicker';
import { ColorPicker } from '@/components/molecules/ColorPicker';
import { backgroundPositions } from '@/constants/background-positions';
import { colorSets, darkColorSet, highlightColors } from '@/constants/colors';
import { useSharePic } from '@/hooks/useSharePic';
import { getColorSetForImage } from '@/utils/image-brightness';
import { scaleImageToDataUrl } from '@/utils/image-scale';

export function StyleSettings() {
	const { state, dispatch, canvasConfig } = useSharePic();
	const { backgroundImage, backgroundPosition, backgroundBlur, backgroundBrightness } = state;

	const uploadBackground = async (file: File) => {
		// As large as the export, more would only cost memory
		const { dataUrl } = await scaleImageToDataUrl(file, canvasConfig.width * 3, canvasConfig.height * 3);
		const colorSet = await getColorSetForImage(dataUrl).catch(() => undefined);
		dispatch({ type: 'SET_BACKGROUND_IMAGE', payload: dataUrl, uploaded: true, colorSet });
	};

	return (
		<>
			<h2>Farbschema</h2>
			<ColorPicker label="Farbschema" colors={colorSets} value={state.colorSet} onChange={color => dispatch({ type: 'SET_COLOR_SET', payload: color })} />
			<h2>Highlightfarbe</h2>
			<ColorPicker label="Highlightfarbe" colors={highlightColors} value={state.highlightColor} onChange={color => dispatch({ type: 'SET_HIGHLIGHT_COLOR', payload: color })} />
			<h2>Hintergrundbild</h2>
			<BackgroundImagePicker
				image={backgroundImage}
				onUpload={uploadBackground}
				// White logo and text stay readable on all of these photos
				onSelectPhoto={path => dispatch({ type: 'SET_BACKGROUND_IMAGE', payload: path, colorSet: darkColorSet })}
				onRemove={() => dispatch({ type: 'SET_BACKGROUND_IMAGE', payload: null })}
			/>
			{backgroundImage && (
				<>
					<label className="field">
						Bildausschnitt
						<select
							value={backgroundPosition.value}
							onChange={event => dispatch({ type: 'SET_BACKGROUND_POSITION', payload: backgroundPositions[event.target.selectedIndex] })}
						>
							{backgroundPositions.map(({ value, displayName }) => <option key={value} value={value}>{displayName}</option>)}
						</select>
					</label>
					<RangeInput label="Unschärfe" min={0} max={20} step={.5} value={backgroundBlur} display={`${backgroundBlur} px`} onChange={value => dispatch({ type: 'SET_BACKGROUND_BLUR', payload: value })} />
					<RangeInput label="Helligkeit" min={0} max={200} value={backgroundBrightness} display={`${backgroundBrightness} %`} onChange={value => dispatch({ type: 'SET_BACKGROUND_BRIGHTNESS', payload: value })} />
				</>
			)}
		</>
	);
}
