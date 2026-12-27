/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { RangeInput } from '@/components/atoms/RangeInput';
import type { ArrowElement, ElementEditorProps } from '@/types/template';

export function ArrowElementEditor({ element: { size }, onChange }: ElementEditorProps<ArrowElement>) {
	return <RangeInput label="Größe" min={20} max={160} value={size} display={`${size} px`} onChange={size => onChange({ size })} />;
}
