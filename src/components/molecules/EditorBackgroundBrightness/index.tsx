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

export function EditorBackgroundBrightness({ brightness, handleBrightness }: { brightness: number; handleBrightness: (value: number) => void }) {
	return <RangeInput label="Helligkeit" min={0} max={200} value={brightness} display={`${brightness} %`} onChange={handleBrightness} />;
}
