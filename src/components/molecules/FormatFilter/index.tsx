/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import './FormatFilter.scss';

export function FormatFilter({ story, onChange }: { story: boolean; onChange: (story: boolean) => void }) {
	return (
		<div className="format-filter" role="group" aria-label="Format">
			<button type="button" aria-pressed={!story} onClick={() => onChange(false)}>Sharepics</button>
			<button type="button" aria-pressed={story} onClick={() => onChange(true)}>Story-Overlays</button>
		</div>
	);
}
