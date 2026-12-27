/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { RangeInput } from '@/components/atoms/Input';

export function EditorBackgroundBlur({ blur, handleBlur }: { blur: number; handleBlur: (value: number) => void }) {
	return <RangeInput label="Unschärfe" min={0} max={20} step={.5} value={blur} display={`${blur} px`} onChange={handleBlur} />;
}
