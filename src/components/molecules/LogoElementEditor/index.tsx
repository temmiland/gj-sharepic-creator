/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useSharePic } from '@/context/SharePicContext';
import { Input } from '@/components/atoms/Input';
import type { LogoElement } from '@/types/template';

export function LogoElementEditor({ element }: { element: LogoElement }) {
	const { dispatch } = useSharePic();
	return (
		<label className="field">
			Ortsgruppe
			<Input
				type="text"
				value={element.localGroup}
				onChange={event => dispatch({ type: 'UPDATE_ELEMENT', payload: { id: element.id, changes: { localGroup: event.target.value } } })}
				placeholder="z. B. Leipzig"
			/>
		</label>
	);
}
