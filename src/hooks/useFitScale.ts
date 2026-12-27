/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useEffect, useRef, useState } from 'react';

/** Scale at which a sheet of the given size fits into the area */
export function useFitScale(width: number, height: number) {
	const area = useRef<HTMLDivElement>(null);
	const [scale, setScale] = useState(1);

	useEffect(() => {
		const observer = new ResizeObserver(([{ contentRect }]) => {
			setScale(Math.max(.05, Math.min(2, contentRect.width / width, contentRect.height / height)));
		});
		observer.observe(area.current!);
		return () => observer.disconnect();
	}, [width, height]);

	return { area, scale };
}
