/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useSharePic } from '@/context/SharePicContext';
import { RangeInput } from '@/components/atoms/Input';
import { pictograms } from '@/constants/pictograms';
import type { PictogramElement } from '@/types/template';
import './PictogramElementEditor.scss';

export function PictogramElementEditor({ element }: { element: PictogramElement }) {
	const { dispatch } = useSharePic();
	const update = (changes: Partial<PictogramElement>) => dispatch({ type: 'UPDATE_ELEMENT', payload: { id: element.id, changes } });

	return (
		<>
			<div className="pictogram-picker" role="radiogroup" aria-label="Piktogramm">
				{pictograms.map(({ name, path }) => (
					<label key={name} title={name}>
						<input type="radio" name={`pictogram-${element.id}`} checked={element.pictogramName === name} onChange={() => update({ pictogramName: name })} aria-label={name} />
						<img src={path} alt="" loading="lazy" />
					</label>
				))}
			</div>
			<RangeInput label="Größe" min={2} max={36} step={.5} value={element.size} display={`${Math.round(element.size * 10)} px`} onChange={size => update({ size })} />
		</>
	);
}
