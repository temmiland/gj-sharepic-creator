/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { Artwork } from '@/components/organisms/Artwork';
import { DraggableElement } from '@/components/organisms/DraggableElement';
import { useSharePic } from '@/hooks/useSharePic';

/** The design on the stage. Elements can be selected, moved, resized and rotated. */
export function EditableArtwork() {
	const { state, canvasConfig, dispatch } = useSharePic();
	return (
		<div onPointerDown={event => {
			if (!(event.target as Element).closest('.template-element')) dispatch({ type: 'SELECT_ELEMENT', payload: null });
		}}>
			<Artwork
				state={state}
				canvasConfig={canvasConfig}
				renderElement={(element, content) => <DraggableElement key={element.id} element={element}>{content}</DraggableElement>}
			/>
		</div>
	);
}
