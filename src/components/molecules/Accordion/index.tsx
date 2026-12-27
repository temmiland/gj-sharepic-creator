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
import './Accordion.scss';

export function Accordion({ summary, children }: { summary: string; children?: React.ReactNode }) {
	const [open, setOpen] = useState(false);

	return (
		<div className={`accordion${open ? ' accordion--open' : ''}`}>
			<button type="button" className="accordion__summary" onClick={() => setOpen(!open)} aria-expanded={open}>
				{summary}
			</button>
			<div className="accordion__content">{children}</div>
		</div>
	);
}
