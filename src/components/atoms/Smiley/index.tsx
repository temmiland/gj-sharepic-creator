/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

export function Smiley({ className }: { className?: string }) {
	return (
		<svg className={className} aria-hidden="true" viewBox="0 0 116 116" fill="currentColor">
			<path fill="#ff91df" stroke="#fff" strokeWidth="3" strokeLinejoin="round" d="M58 2 68 15 83 7 86 23 103 23 99 40 114 47 103 60 114 73 98 80 101 97 84 96 79 112 65 103 54 115 45 101 29 108 27 91 10 90 15 74 1 65 13 53 4 39 20 34 19 17 36 20 43 4 56 15Z" />
			<ellipse cx="47" cy="46" rx="4.6" ry="10" /><ellipse cx="69" cy="46" rx="4.6" ry="10" />
			<path d="M33 62C38 92 78 92 83 62M29 64 36 60M80 60 87 64" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" fill="none" />
		</svg>
	);
}
