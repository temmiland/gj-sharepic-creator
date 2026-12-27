/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

/** For use inside a label. Resets itself so the same file can be chosen twice. */
export function HiddenFileInput({ accept, onFile }: { accept: string; onFile: (file: File) => void }) {
	return (
		<input
			type="file"
			className="sr-only"
			accept={accept}
			onChange={event => {
				const file = event.target.files?.[0];
				event.target.value = '';
				if (file) onFile(file);
			}}
		/>
	);
}
