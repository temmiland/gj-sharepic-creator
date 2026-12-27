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
import { FileInput } from '@/components/atoms/Input';
import { Icon } from '@/components/atoms/Icon';
import type { Photo } from '@/constants/photos';
import { scaleImageToDataUrl } from '@/utils/image-scale';
import './EditorBackgroundImage.scss';

type EditorBackgroundImageProps = {
	image: string | null;
	handleBackgroundImage: (dataUrl: string) => void;
	handleFileDelete: () => void;
	photos: Photo[];
	handlePhoto: (path: string) => void;
};

export function EditorBackgroundImage({ image, handleBackgroundImage, handleFileDelete, photos, handlePhoto }: EditorBackgroundImageProps) {
	const [error, setError] = useState(false);

	const handleFile = async (file: File) => {
		setError(false);
		try {
			// Scale to 3× the 360×450 canvas so the image stays sharp in the 3× export,
			// while drastically reducing memory usage for large photos.
			const { dataUrl } = await scaleImageToDataUrl(file, 1080, 1350);
			handleBackgroundImage(dataUrl);
		} catch {
			setError(true);
		}
	};

	return (
		<>
			<h2>Hintergrundbild</h2>
			<div className="background-image">
				{image && <img src={image} alt="Aktuelles Hintergrundbild" />}
				<FileInput accept="image/*" onFile={handleFile}>{image ? 'Ersetzen' : 'Eigenes Bild'}</FileInput>
				{image && <button type="button" className="tool-button tool-button--danger" aria-label="Hintergrundbild entfernen" title="Entfernen" onClick={handleFileDelete}><Icon name="trash" size={18} /></button>}
			</div>
			<div className="photo-picker" role="group" aria-label="Freie Fotos">
				{photos.map(({ name, path }) => (
					<button key={path} type="button" aria-label={name} title={name} aria-pressed={image === path} onClick={() => handlePhoto(path)}>
						<img src={path} alt="" loading="lazy" />
					</button>
				))}
			</div>
			{error && <p className="form-error" role="alert">Diese Datei lässt sich nicht als Bild öffnen. Nimm ein JPG, PNG oder WebP.</p>}
		</>
	);
}
