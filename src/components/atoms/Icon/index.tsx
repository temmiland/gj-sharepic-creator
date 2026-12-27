/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

const paths = {
	panel: 'M3 4h18v16H3zM14 4v16',
	copy: 'M8 8h13v13H8zM15 5V3H3v12h2',
	lock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
	unlock: 'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0M12 14v3',
	up: 'M12 21V3m-7 7 7-7 7 7',
	down: 'M12 3v18m-7-7 7 7 7-7',
	heart: 'M20.5 5.5a5.4 5.4 0 0 0-7.7 0l-.8.9-.8-.9a5.4 5.4 0 0 0-7.7 7.7L12 21l8.5-7.8a5.4 5.4 0 0 0 0-7.7Z',
	external: 'M5 19 19 5M6 5h13v13',
	book: 'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
	menu: 'M3 6h18M3 12h18M3 18h18',
	close: 'M5 5l14 14M5 19 19 5',
	image: 'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 17l5-5 4 4 4-5 5 6M10 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z',
	story: 'M8 2h8q2.5 0 2.5 2.5v15Q18.5 22 16 22H8q-2.5 0-2.5-2.5v-15Q5.5 2 8 2ZM11 18.5h2',
	left: 'M20 12H4m7-7-7 7 7 7',
	right: 'M4 12h16m-7-7 7 7-7 7',
	check: 'm4 12 5 5L20 6',
	undo: 'M3 9h12a6 6 0 0 1 0 12h-2M9 3 3 9l6 6',
	redo: 'M21 9H9a6 6 0 0 0 0 12h2M15 3l6 6-6 6',
	full: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
	share: 'M9 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM21 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm0 14a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9 10.5 15 7m-6 6.5 6 3.5',
	download: 'M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
	upload: 'M12 15V3m-5 5 5-5 5 5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
	grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
	layers: 'm2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
	style: 'M12 2a10 10 0 0 0 0 20h1a2 2 0 0 0 1.7-3q-2-4 2-4H18c6 0 5-13-6-13ZM6 12h.2M9 7h.2M14 6h.2M18 10h.2',
	save: 'M3 3h14l4 4v14H3zM7 3v6h9V3M7 21v-8h10v8',
	trash: 'M3 6h18M9 6V3h6v3m-10 0 1.5 15h11L19 6m-9 4v7m4-7v7',
	eye: 'M2 12q10-16 20 0-10 16-20 0Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
	hidden: 'M3 3l18 18M6 6.9Q4 8.5 2 12q6 10 14 7m-6-14q7-2 12 7l-2.5 3.5M9 10a3.3 3.3 0 0 0 5 5',
	centerX: 'M12 2v20M2 12h6M22 12h-6M5.5 9l3 3-3 3M18.5 9l-3 3 3 3',
	centerY: 'M2 12h20M12 2v6M12 22v-6M9 5.5l3 3 3-3M9 18.5l3-3 3 3',
	mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
	edit: 'm4 16 12-12q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4',
};

export type IconName = keyof typeof paths;

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
	return (
		<svg aria-hidden="true" className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
			<path d={paths[name]} />
		</svg>
	);
}
