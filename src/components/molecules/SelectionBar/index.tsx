/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { Icon } from '@/components/atoms/Icon';
import { useSharePic } from '@/context/SharePicContext';
import { centerElementHorizontally, centerElementVertically } from '@/utils/element-size';
import { getElementTypeLabel } from '@/utils/element-labels';
import { isSticker } from '@/constants/stickers';
import type { TemplateElement } from '@/types/template';
import './SelectionBar.scss';

/** Actions for the element selected on the canvas. Always keeps its height so the canvas doesn't jump. */
export function SelectionBar({ onEdit }: { onEdit: () => void }) {
	const { state, dispatch, canvasConfig } = useSharePic();
	const element = state.elements.find(item => item.id === state.selectedElementId);

	if (!element) {
		return <div className="selection-bar"><p>Tippe ein Element an, um es zu bearbeiten.</p></div>;
	}

	const label = element.type === 'image' && isSticker(element.src) ? 'Sticker' : getElementTypeLabel(element.type);
	const update = (changes: Partial<TemplateElement>) => dispatch({ type: 'UPDATE_ELEMENT', payload: { id: element.id, changes } });

	return (
		<div className="selection-bar">
			<div className="selection-bar__actions" role="group" aria-label={`${label} bearbeiten`}>
				<strong>{label}</strong>
				<button type="button" className="tool-button" aria-label="Bearbeiten" title="Bearbeiten" onClick={onEdit}><Icon name="edit" size={18} /></button>
				<button type="button" className="tool-button" aria-label="Horizontal zentrieren" title="Horizontal zentrieren" onClick={() => update({ x: centerElementHorizontally(element, canvasConfig.width) })}><Icon name="centerX" size={18} /></button>
				<button type="button" className="tool-button" aria-label="Vertikal zentrieren" title="Vertikal zentrieren" onClick={() => update({ y: centerElementVertically(element, canvasConfig.height) })}><Icon name="centerY" size={18} /></button>
				<button type="button" className="tool-button tool-button--danger" aria-label="Löschen" title="Löschen (Entf)" onClick={() => dispatch({ type: 'REMOVE_ELEMENT', payload: element.id })}><Icon name="trash" size={18} /></button>
			</div>
		</div>
	);
}
