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
import { generateUUID } from '@/utils/uuid';
import { scaleImageToDataUrl } from '@/utils/image-scale';
import { getElementTypeLabel } from '@/utils/element-labels';
import { ElementTypeIcon } from '@/components/atoms/ElementTypeIcon';
import { stickers } from '@/constants/stickers';
import type { TemplateElement, TemplateElementType } from '@/types/template';
import './AddElementButton.scss';

export function AddElementButton() {
	const { dispatch, canvasConfig: { width, height } } = useSharePic();
	const [error, setError] = useState(false);

	const addElement = (type: TemplateElementType) => {
		const id = `${type}-${generateUUID().slice(0, 8)}`;
		let element: TemplateElement;

		switch (type) {
			case 'heading':
				element = { id, type, x: 29, y: 75, visible: true, content: ['Überschrift'], fontSize: 3.75, width: 297 };
				break;
			case 'text':
				element = { id, type, x: 29, y: 200, visible: true, content: ['Dein Text'], width: 297 };
				break;
			case 'logo':
				element = { id, type, x: 12, y: height - 45, visible: true, localGroup: '' };
				break;
			case 'arrow':
				element = { id, type, x: 308, y: height - 52, visible: true, size: 50 };
				break;
			case 'pictogram':
				element = { id, type, x: 100, y: 100, visible: true, pictogramName: 'Banner', size: 18 };
				break;
			default:
				return;
		}

		dispatch({ type: 'ADD_ELEMENT', payload: element });
	};

	const handleImageFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;
		e.target.value = '';
		setError(false);
		const image = await scaleImageToDataUrl(file, 1080, 1080).catch(() => null);
		if (!image) {
			setError(true);
			return;
		}
		const { dataUrl, naturalWidth, naturalHeight } = image;
		const displayScale = Math.min(1, 300 / naturalWidth, 300 / naturalHeight);
		const w = Math.round(naturalWidth * displayScale);
		const h = Math.round(naturalHeight * displayScale);
		const id = `image-${generateUUID().slice(0, 8)}`;
		dispatch({
			type: 'ADD_ELEMENT',
			payload: {
				id, type: 'image',
				x: Math.round((width - w) / 2), y: Math.round((height - h) / 2),
				visible: true, src: dataUrl, width: w, height: h, opacity: 1, rotation: 0,
			},
		});
	};

	return (
		<>
			<h2>Hinzufügen</h2>
			<div className="add-element">
				{(['heading', 'text', 'logo', 'arrow', 'pictogram'] as TemplateElementType[]).map(type => (
					<button key={type} type="button" onClick={() => addElement(type)}>
						<ElementTypeIcon type={type} />
						<span>{getElementTypeLabel(type)}</span>
					</button>
				))}
				<button
					type="button"
					onClick={() => dispatch({
						type: 'ADD_ELEMENT',
						payload: { id: `image-${generateUUID().slice(0, 8)}`, type: 'image', x: 110, y: 110, visible: true, src: stickers[0].path, width: 140, height: 140, opacity: 1, rotation: 0 },
					})}
				>
					<img src={stickers[0].path} alt="" />
					<span>Sticker</span>
				</button>
				<label>
					<ElementTypeIcon type="image" />
					<span>{getElementTypeLabel('image')}</span>
					<input type="file" accept="image/*" onChange={handleImageFile} className="sr-only" />
				</label>
			</div>
			{error && <p className="form-error add-element__error" role="alert">Diese Datei lässt sich nicht als Bild öffnen. Nimm ein JPG, PNG oder WebP.</p>}
		</>
	);
}
