/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import './ZoomControl.scss';

const MIN = .5;
const MAX = 3;
const STEP = .25;

/** 1 fits the sheet into its area. */
export function ZoomControl({ zoom, onChange }: { zoom: number; onChange: (zoom: number) => void }) {
	return (
		<div className="zoom-control" role="group" aria-label="Zoom">
			<button type="button" aria-label="Verkleinern" disabled={zoom <= MIN} onClick={() => onChange(zoom - STEP)}>−</button>
			<button type="button" aria-label="Einpassen" title="Einpassen" onClick={() => onChange(1)}>{zoom * 100} %</button>
			<button type="button" aria-label="Vergrößern" disabled={zoom >= MAX} onClick={() => onChange(zoom + STEP)}>+</button>
		</div>
	);
}
