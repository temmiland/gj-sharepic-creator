/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useEffect, useRef } from 'react';
import { useSharePic } from '@/context/SharePicContext';
import { getElementTypeLabel } from '@/utils/element-labels';
import { Icon } from '@/components/atoms/Icon';
import { ElementTypeIcon } from '@/components/atoms/ElementTypeIcon';
import { Input } from '@/components/atoms/Input';
import { Accordion } from '@/components/molecules/Accordion';
import { HeadingElementEditor } from '@/components/molecules/HeadingElementEditor';
import { TextElementEditor } from '@/components/molecules/TextElementEditor';
import { LogoElementEditor } from '@/components/molecules/LogoElementEditor';
import { ArrowElementEditor } from '@/components/molecules/ArrowElementEditor';
import { PictogramElementEditor } from '@/components/molecules/PictogramElementEditor';
import { ImageElementEditor } from '@/components/organisms/ImageElementEditor';
import { isSticker } from '@/constants/stickers';
import type { TemplateElement } from '@/types/template';
import './ElementEditor.scss';

/** Short excerpt so several elements of the same type stay distinguishable. */
function getSummary(element: TemplateElement): string {
	switch (element.type) {
		case 'heading':
		case 'text': return element.content.join(' ').replace(/[*#%~_]/g, '').trim();
		case 'logo': return element.localGroup;
		case 'pictogram': return element.pictogramName;
		default: return '';
	}
}

export function ElementEditor({ element, isSelected = false }: { element: TemplateElement; isSelected?: boolean }) {
	const { dispatch } = useSharePic();
	const container = useRef<HTMLDivElement>(null);
	const label = element.type === 'image' && isSticker(element.src) ? 'Sticker' : getElementTypeLabel(element.type);
	const bodyId = `element-${element.id}`;

	const update = (changes: Partial<TemplateElement>) => dispatch({ type: 'UPDATE_ELEMENT', payload: { id: element.id, changes } });

	useEffect(() => {
		if (!isSelected) return;
		// scrollIntoView would also move the page and push the canvas out of view
		const panel = container.current!.closest('.panel__content');
		if (panel) panel.scrollTop += container.current!.getBoundingClientRect().top - panel.getBoundingClientRect().top - 16;
	}, [isSelected]);

	return (
		<div ref={container} className={`element-editor${isSelected ? ' element-editor--selected' : ''}${element.visible ? '' : ' element-editor--hidden'}`}>
			<div className="element-editor__header">
				<button
					type="button" className="element-editor__toggle" aria-expanded={isSelected} aria-controls={bodyId}
					onClick={() => dispatch({ type: 'SELECT_ELEMENT', payload: isSelected ? null : element.id })}
				>
					<span className="element-editor__icon"><ElementTypeIcon type={element.type} /></span>
					<span className="element-editor__name">{label} <small>{getSummary(element)}</small></span>
				</button>
				<button
					type="button" className="tool-button" onClick={() => update({ visible: !element.visible })}
					aria-label={`${label} ${element.visible ? 'ausblenden' : 'einblenden'}`} title={element.visible ? 'Ausblenden' : 'Einblenden'}
				><Icon name={element.visible ? 'eye' : 'hidden'} size={18} /></button>
				<button
					type="button" className="tool-button tool-button--danger" onClick={() => dispatch({ type: 'REMOVE_ELEMENT', payload: element.id })}
					aria-label={`${label} löschen`} title="Löschen"
				><Icon name="trash" size={18} /></button>
			</div>
			<div className="element-editor__body" id={bodyId} hidden={!isSelected}>
				{isSelected && (
					<>
						{element.type === 'heading' && <HeadingElementEditor element={element} />}
						{element.type === 'text' && <TextElementEditor element={element} />}
						{element.type === 'logo' && <LogoElementEditor element={element} />}
						{element.type === 'arrow' && <ArrowElementEditor element={element} />}
						{element.type === 'pictogram' && <PictogramElementEditor element={element} />}
						{element.type === 'image' && <ImageElementEditor element={element} />}
						<Accordion summary="Genaue Position">
							<div className="field-row">
								<label className="field">Von links (px)<Input type="number" value={Math.round(element.x)} onChange={event => update({ x: Number(event.target.value) })} /></label>
								<label className="field">Von oben (px)<Input type="number" value={Math.round(element.y)} onChange={event => update({ y: Number(event.target.value) })} /></label>
							</div>
						</Accordion>
					</>
				)}
			</div>
		</div>
	);
}
