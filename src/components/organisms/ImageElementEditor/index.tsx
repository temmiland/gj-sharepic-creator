/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useState } from 'react';
import { useSharePic } from '@/context/SharePicContext';
import { FileInput, RangeInput } from '@/components/atoms/Input';
import '@/components/molecules/PictogramElementEditor/PictogramElementEditor.scss';
import { scaleImageToDataUrl } from '@/utils/image-scale';
import { stickers, isSticker } from '@/constants/stickers';
import type { ImageElement } from '@/types/template';

export function ImageElementEditor({ element }: { element: ImageElement }) {
	const { dispatch } = useSharePic();
	const [error, setError] = useState(false);
	const update = (changes: Partial<ImageElement>) => dispatch({ type: 'UPDATE_ELEMENT', payload: { id: element.id, changes } });

	const handleReplace = async (file: File) => {
		setError(false);
		try {
			const { dataUrl, naturalWidth, naturalHeight } = await scaleImageToDataUrl(file, 1080, 1080);
			const displayScale = Math.min(1, 300 / naturalWidth, 300 / naturalHeight);
			update({ src: dataUrl, width: Math.round(naturalWidth * displayScale), height: Math.round(naturalHeight * displayScale) });
		} catch {
			setError(true);
		}
	};

	return (
		<>
			{isSticker(element.src) ? (
				<div className="pictogram-picker" role="radiogroup" aria-label="Sticker">
					{stickers.map(({ name, path, ratio }) => (
						<label key={path} title={name} className="is-sticker">
							<input type="radio" name={`sticker-${element.id}`} checked={element.src === path} onChange={() => update({ src: path, height: Math.round(element.width * ratio) })} aria-label={name} />
							<img src={path} alt="" />
						</label>
					))}
				</div>
			) : <div className="field"><FileInput accept="image/*" onFile={handleReplace}>Bild ersetzen</FileInput></div>}
			{error && <p className="form-error" role="alert">Diese Datei lässt sich nicht als Bild öffnen. Nimm ein JPG, PNG oder WebP.</p>}
			<RangeInput
				label="Größe" min={20} max={720} value={element.width} display={`${Math.round(element.width)} × ${Math.round(element.height)} px`}
				onChange={width => update({ width, height: Math.round(width * element.height / element.width) })}
			/>
			<RangeInput label="Deckkraft" min={0} max={1} step={.01} value={element.opacity} display={`${Math.round(element.opacity * 100)} %`} onChange={opacity => update({ opacity })} />
			<RangeInput label="Drehung" min={-180} max={180} value={element.rotation ?? 0} display={`${element.rotation ?? 0}°`} onChange={rotation => update({ rotation })} />
		</>
	);
}
