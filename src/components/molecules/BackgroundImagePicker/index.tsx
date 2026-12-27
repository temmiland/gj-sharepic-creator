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
import { ToolButton } from '@/components/atoms/ToolButton';
import { FileInput } from '@/components/molecules/FileInput';
import { IMAGE_FILE_ERROR } from '@/constants/messages';
import { photos } from '@/constants/photos';
import './BackgroundImagePicker.scss';

type BackgroundImagePickerProps = {
	image: string | null;
	/** Rejects if the file can't be read as an image */
	onUpload: (file: File) => Promise<void>;
	onSelectPhoto: (path: string) => void;
	onRemove: () => void;
};

export function BackgroundImagePicker({ image, onUpload, onSelectPhoto, onRemove }: BackgroundImagePickerProps) {
	const [failed, setFailed] = useState(false);

	const upload = (file: File) => {
		setFailed(false);
		onUpload(file).catch(() => setFailed(true));
	};

	return (
		<>
			<div className="background-image">
				{image && <img src={image} alt="Aktuelles Hintergrundbild" />}
				<FileInput accept="image/*" onFile={upload}>{image ? 'Ersetzen' : 'Eigenes Bild'}</FileInput>
				{image && <ToolButton icon="trash" label="Hintergrundbild entfernen" title="Entfernen" danger onClick={onRemove} />}
			</div>
			<div className="photo-picker" role="group" aria-label="Freie Fotos">
				{photos.map(({ name, path }) => (
					<button key={path} type="button" aria-label={name} title={name} aria-pressed={image === path} onClick={() => onSelectPhoto(path)}>
						<img src={path} alt="" loading="lazy" />
					</button>
				))}
			</div>
			{failed && <FormError>{IMAGE_FILE_ERROR}</FormError>}
		</>
	);
}
