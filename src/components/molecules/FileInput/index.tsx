/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { HiddenFileInput } from '@/components/atoms/HiddenFileInput';
import { Icon } from '@/components/atoms/Icon';
import './FileInput.scss';

type FileInputProps = React.ComponentProps<typeof HiddenFileInput> & { children: React.ReactNode };

/** File picker that looks like a button. */
export function FileInput({ children, ...props }: FileInputProps) {
	return (
		<label className="pill file-input">
			<Icon name="upload" size={18} />{children}
			<HiddenFileInput {...props} />
		</label>
	);
}
