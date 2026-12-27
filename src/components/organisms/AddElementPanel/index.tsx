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
import { ElementTypeIcon } from '@/components/atoms/ElementTypeIcon';
import { FormError } from '@/components/atoms/FormError';
import { HiddenFileInput } from '@/components/atoms/HiddenFileInput';
import { IMAGE_FILE_ERROR } from '@/constants/messages';
import { stickers } from '@/constants/stickers';
import { useSharePic } from '@/hooks/useSharePic';
import type { TemplateElement } from '@/types/template';
import { createElement, createImageElement, createStickerElement, getElementTypeLabel } from '@/utils/elements';
import { loadElementImage } from '@/utils/image-scale';
import './AddElementPanel.scss';

const types = ['heading', 'text', 'logo', 'arrow', 'pictogram'] as const;

export function AddElementPanel() {
	const { dispatch, canvasConfig } = useSharePic();
	const [failed, setFailed] = useState(false);

	const add = (element: TemplateElement) => dispatch({ type: 'ADD_ELEMENT', payload: element });

	const addImage = (file: File) => {
		setFailed(false);
		loadElementImage(file).then(image => add(createImageElement(image, canvasConfig)), () => setFailed(true));
	};

	return (
		<>
			<h2>Hinzufügen</h2>
			<div className="add-element">
				{types.map(type => (
					<button key={type} type="button" onClick={() => add(createElement(type, canvasConfig))}>
						<ElementTypeIcon type={type} />
						<span>{getElementTypeLabel(type)}</span>
					</button>
				))}
				<button type="button" onClick={() => add(createStickerElement(canvasConfig))}>
					<img src={stickers[0].path} alt="" />
					<span>Sticker</span>
				</button>
				<label>
					<ElementTypeIcon type="image" />
					<span>{getElementTypeLabel('image')}</span>
					<HiddenFileInput accept="image/*" onFile={addImage} />
				</label>
			</div>
			{failed && <FormError>{IMAGE_FILE_ERROR}</FormError>}
		</>
	);
}
