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
import { FormError } from '@/components/atoms/FormError';
import { RangeInput } from '@/components/atoms/RangeInput';
import { FileInput } from '@/components/molecules/FileInput';
import { ImagePicker } from '@/components/molecules/ImagePicker';
import { IMAGE_FILE_ERROR } from '@/constants/messages';
import { isSticker, stickers } from '@/constants/stickers';
import type { ElementEditorProps, ImageElement } from '@/types/template';
import { loadElementImage } from '@/utils/image-scale';

export function ImageElementEditor({ element, onChange }: ElementEditorProps<ImageElement>) {
	const { src, width, height, opacity, rotation = 0 } = element;
	const [failed, setFailed] = useState(false);

	const replace = (file: File) => {
		setFailed(false);
		loadElementImage(file).then(onChange, () => setFailed(true));
	};

	return (
		<>
			{isSticker(src) ? (
				<ImagePicker
					label="Sticker" options={stickers} tinted
					isSelected={({ path }) => path === src}
					onSelect={({ path, ratio }) => onChange({ src: path, height: Math.round(width * ratio) })}
				/>
			) : <div className="field"><FileInput accept="image/*" onFile={replace}>Bild ersetzen</FileInput></div>}
			{failed && <FormError>{IMAGE_FILE_ERROR}</FormError>}
			<RangeInput
				label="Größe" min={20} max={720} value={width} display={`${Math.round(width)} × ${Math.round(height)} px`}
				onChange={newWidth => onChange({ width: newWidth, height: Math.round(newWidth * height / width) })}
			/>
			<RangeInput label="Deckkraft" min={0} max={1} step={.01} value={opacity} display={`${Math.round(opacity * 100)} %`} onChange={opacity => onChange({ opacity })} />
			<RangeInput label="Drehung" min={-180} max={180} value={rotation} display={`${rotation}°`} onChange={rotation => onChange({ rotation })} />
		</>
	);
}
