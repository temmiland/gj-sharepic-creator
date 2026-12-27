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
import { ElementTypeIcon } from '@/components/atoms/ElementTypeIcon';
import { Input } from '@/components/atoms/Input';
import { ToolButton } from '@/components/atoms/ToolButton';
import { Accordion } from '@/components/molecules/Accordion';
import { ArrowElementEditor } from '@/components/molecules/ArrowElementEditor';
import { HeadingElementEditor } from '@/components/molecules/HeadingElementEditor';
import { ImageElementEditor } from '@/components/molecules/ImageElementEditor';
import { LogoElementEditor } from '@/components/molecules/LogoElementEditor';
import { PictogramElementEditor } from '@/components/molecules/PictogramElementEditor';
import { TextElementEditor } from '@/components/molecules/TextElementEditor';
import { useSharePic } from '@/hooks/useSharePic';
import type { ElementEditorProps, TemplateElement } from '@/types/template';
import { getElementLabel, getElementSummary } from '@/utils/elements';
import './ElementEditor.scss';

function TypeEditor({ element, onChange }: ElementEditorProps<TemplateElement>) {
	switch (element.type) {
		case 'heading': return <HeadingElementEditor element={element} onChange={onChange} />;
		case 'text': return <TextElementEditor element={element} onChange={onChange} />;
		case 'logo': return <LogoElementEditor element={element} onChange={onChange} />;
		case 'arrow': return <ArrowElementEditor element={element} onChange={onChange} />;
		case 'pictogram': return <PictogramElementEditor element={element} onChange={onChange} />;
		case 'image': return <ImageElementEditor element={element} onChange={onChange} />;
	}
}

/** Entry in the element list. The selected one is open. */
export function ElementEditor({ element, isSelected }: { element: TemplateElement; isSelected: boolean }) {
	const { dispatch } = useSharePic();
	const container = useRef<HTMLDivElement>(null);
	const label = getElementLabel(element);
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
					<span className="element-editor__name">{label} <small>{getElementSummary(element)}</small></span>
				</button>
				<ToolButton
					icon={element.visible ? 'eye' : 'hidden'}
					label={`${label} ${element.visible ? 'ausblenden' : 'einblenden'}`} title={element.visible ? 'Ausblenden' : 'Einblenden'}
					onClick={() => update({ visible: !element.visible })}
				/>
				<ToolButton icon="trash" label={`${label} löschen`} title="Löschen" danger onClick={() => dispatch({ type: 'REMOVE_ELEMENT', payload: element.id })} />
			</div>
			<div className="element-editor__body" id={bodyId} hidden={!isSelected}>
				{isSelected && (
					<>
						<TypeEditor element={element} onChange={update} />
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
