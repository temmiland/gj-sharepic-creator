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
import './DraftStatus.scss';

export function DraftStatus({ onDelete }: { onDelete: () => void }) {
	return (
		<div className="draft-status">
			<p><Icon name="check" size={16} /> Entwurf in diesem Browser gesichert</p>
			<button type="button" onClick={onDelete}>Entwurf löschen</button>
		</div>
	);
}
