/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { Input } from '@/components/atoms/Input';
import type { ElementEditorProps, LogoElement } from '@/types/template';

export function LogoElementEditor({ element, onChange }: ElementEditorProps<LogoElement>) {
	return (
		<label className="field">
			Ortsgruppe
			<Input type="text" value={element.localGroup} onChange={event => onChange({ localGroup: event.target.value })} placeholder="z. B. Leipzig" />
		</label>
	);
}
