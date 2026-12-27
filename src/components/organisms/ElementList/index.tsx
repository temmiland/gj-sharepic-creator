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
import { frontToBack } from '@/utils/element-style';

export function ElementList() {
	const { state: { elements, selectedElementId } } = useSharePic();
	const ordered = frontToBack(elements);
	return (
		<>
			<h2>Elemente</h2>
			{elements.length === 0 && <p className="hint">Noch nichts drauf. Füge unten dein erstes Element hinzu.</p>}
			{ordered.length > 1 && <p className="hint">Am Griff ziehen, um Ebenen zu sortieren. Oben liegt vorne.</p>}
			{ordered.map((element, index) => (
				<ElementEditor key={element.id} element={element} isSelected={element.id === selectedElementId}
					above={ordered[index - 1]?.id} below={ordered[index + 1]?.id} />
			))}
			<AddElementPanel />
		</>
	);
}
