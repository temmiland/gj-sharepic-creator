/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { ToolButton } from '@/components/atoms/ToolButton';
import { useSharePic } from '@/hooks/useSharePic';
import type { TemplateElement } from '@/types/template';
import { centerElementHorizontally, centerElementVertically } from '@/utils/element-size';
import { getElementLabel } from '@/utils/elements';
import './SelectionBar.scss';

/** Actions for the element selected on the canvas. Always keeps its height so the canvas doesn't jump. */
export function SelectionBar({ onEdit }: { onEdit: () => void }) {
	const { state, dispatch, canvasConfig } = useSharePic();
	const element = state.elements.find(({ id }) => id === state.selectedElementId);

	if (!element) {
		return <div className="selection-bar"><p>Tippe ein Element an, um es zu bearbeiten.</p></div>;
	}

	const label = getElementLabel(element);
	const update = (changes: Partial<TemplateElement>) => dispatch({ type: 'UPDATE_ELEMENT', payload: { id: element.id, changes } });

	return (
		<div className="selection-bar">
			<div className="selection-bar__actions" role="group" aria-label={`${label} bearbeiten`}>
				<strong>{label}</strong>
				{element.locked ? (
					<ToolButton icon="lock" label="Entsperren" onClick={() => dispatch({ type: 'TOGGLE_LOCK', payload: element.id })} />
				) : (
					<>
						<ToolButton icon="edit" label="Bearbeiten" onClick={onEdit} />
						<ToolButton icon="centerX" label="Horizontal zentrieren" onClick={() => update({ x: centerElementHorizontally(element, canvasConfig.width) })} />
						<ToolButton icon="centerY" label="Vertikal zentrieren" onClick={() => update({ y: centerElementVertically(element, canvasConfig.height) })} />
						<ToolButton icon="trash" label="Löschen" title="Löschen (Entf)" danger onClick={() => dispatch({ type: 'REMOVE_ELEMENT', payload: element.id })} />
					</>
				)}
			</div>
		</div>
	);
}
