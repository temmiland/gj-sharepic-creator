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
import { EditorHeading } from '@/components/molecules/EditorHeading';
import type { HeadingElement } from '@/types/template';

export function HeadingElementEditor({ element }: { element: HeadingElement }) {
	const { dispatch } = useSharePic();
	const update = (changes: Partial<HeadingElement>) => dispatch({ type: 'UPDATE_ELEMENT', payload: { id: element.id, changes } });

	return (
		<>
			<EditorHeading
				value={element.content.join('\n')}
				onChange={value => update({ content: value.split(/\r?\n/).slice(0, 5) })}
			/>
			<label className="check">
				<input type="checkbox" checked={!element.plain} onChange={event => update({ plain: !event.target.checked })} />
				Kasten hinter dem Text
			</label>
			<RangeInput label="Schriftgröße" min={1} max={16} step={.05} value={element.fontSize} display={`${Math.round(element.fontSize * 10)} px`} onChange={fontSize => update({ fontSize })} />
			<RangeInput label="Zeilenabstand" min={-16} max={32} value={element.lineGap ?? 0} display={`${element.lineGap ?? 0} px`} onChange={lineGap => update({ lineGap })} />
		</>
	);
}
