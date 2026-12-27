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
import { EditorText } from '@/components/molecules/EditorText';
import type { TextElement } from '@/types/template';

export function TextElementEditor({ element }: { element: TextElement }) {
	const { dispatch } = useSharePic();
	const update = (changes: Partial<TextElement>) => dispatch({ type: 'UPDATE_ELEMENT', payload: { id: element.id, changes } });

	return (
		<>
			<EditorText value={element.content.join('\n')} onChange={value => update({ content: value.split(/\r?\n/) })} />
			<RangeInput label="Schriftgröße" min={1} max={3} step={.05} value={element.fontSize ?? 1.4} display={`${Math.round((element.fontSize ?? 1.4) * 10)} px`} onChange={fontSize => update({ fontSize })} />
			<RangeInput label="Zeilenabstand" min={1} max={2.4} step={.05} value={element.lineHeight ?? 1.6} display={`${Math.round((element.lineHeight ?? 1.6) * 100)} %`} onChange={lineHeight => update({ lineHeight })} />
			<RangeInput label="Absatzabstand" min={0} max={3} step={.05} value={element.paragraphGap ?? 1} display={`${Math.round((element.paragraphGap ?? 1) * (element.fontSize ?? 1.4) * 10)} px`} onChange={paragraphGap => update({ paragraphGap })} />
			<RangeInput label="Breite" min={50} max={360} value={element.width} display={`${Math.round(element.width)} px`} onChange={width => update({ width })} />
		</>
	);
}
