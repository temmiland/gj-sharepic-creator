/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { AddElementPanel } from '@/components/organisms/AddElementPanel';
import { ElementEditor } from '@/components/organisms/ElementEditor';
import { useSharePic } from '@/hooks/useSharePic';

export function ElementList() {
	const { state: { elements, selectedElementId } } = useSharePic();
	return (
		<>
			<h2>Elemente</h2>
			{elements.length === 0 && <p className="hint">Noch nichts drauf. Füge unten dein erstes Element hinzu.</p>}
			{elements.map(element => <ElementEditor key={element.id} element={element} isSelected={element.id === selectedElementId} />)}
			<AddElementPanel />
		</>
	);
}
