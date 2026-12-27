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
import { ImagePicker } from '@/components/molecules/ImagePicker';
import { pictograms } from '@/constants/pictograms';
import type { ElementEditorProps, PictogramElement } from '@/types/template';

export function PictogramElementEditor({ element: { pictogramName, size }, onChange }: ElementEditorProps<PictogramElement>) {
	return (
		<>
			<ImagePicker label="Piktogramm" options={pictograms} isSelected={({ name }) => name === pictogramName} onSelect={({ name }) => onChange({ pictogramName: name })} />
			<RangeInput label="Größe" min={2} max={36} step={.5} value={size} display={`${Math.round(size * 10)} px`} onChange={size => onChange({ size })} />
		</>
	);
}
