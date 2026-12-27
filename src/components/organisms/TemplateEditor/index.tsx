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
import { Icon } from '@/components/atoms/Icon';
import { colorSets, highlightColors } from '@/constants/colors';
import { photos } from '@/constants/photos';
import { backgroundPositions } from '@/constants/background-positions';
import { EditorColorSet } from '@/components/organisms/EditorColorSet';
import { EditorHighlightColor } from '@/components/organisms/EditorHighlightColor';
import { EditorBackgroundImage } from '@/components/molecules/EditorBackgroundImage';
import { EditorBackgroundPosition } from '@/components/molecules/EditorBackgroundPosition';
import { EditorBackgroundBlur } from '@/components/molecules/EditorBackgroundBlur';
import { EditorBackgroundBrightness } from '@/components/molecules/EditorBackgroundBrightness';
import { ElementEditor } from '@/components/organisms/ElementEditor';
import { AddElementButton } from '@/components/organisms/AddElementButton';
import { TemplateIOSection } from '@/components/organisms/TemplateIOSection';
import { TemplatePicker } from '@/components/organisms/TemplatePicker';
import './TemplateEditor.scss';

const tabs = [
	{ id: 'templates', label: 'Vorlagen', icon: 'grid' },
	{ id: 'content', label: 'Inhalt', icon: 'layers' },
	{ id: 'style', label: 'Stil', icon: 'style' },
	{ id: 'save', label: 'Speichern', icon: 'save' },
] as const;

export type EditorTab = typeof tabs[number]['id'];

export function TemplateEditor({ tab, onTabChange }: { tab: EditorTab; onTabChange: (tab: EditorTab) => void }) {
	const content = useRef<HTMLDivElement>(null);

	useEffect(() => { content.current!.scrollTop = 0; }, [tab]);

	const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
		const index = tabs.findIndex(item => item.id === tab);
		const target = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
		if (target === undefined) return;
		// Keeps the canvas from moving the selected element with the same key
		event.stopPropagation();
		event.preventDefault();
		const next = (target + tabs.length) % tabs.length;
		onTabChange(tabs[next].id);
		(event.currentTarget.children[next] as HTMLElement).focus();
	};

	return (
		<div className="panel">
			<div className="panel__tabs" role="tablist" aria-label="Bearbeiten" onKeyDown={handleKeyDown}>
				{tabs.map(item => (
					<button
						key={item.id} type="button" role="tab" id={`tab-${item.id}`} aria-controls="editor-panel"
						aria-selected={tab === item.id} tabIndex={tab === item.id ? 0 : -1}
						onClick={() => onTabChange(item.id)}
					>
						<Icon name={item.icon} size={20} />{item.label}
					</button>
				))}
			</div>
			<div className="panel__content" ref={content} role="tabpanel" id="editor-panel" aria-labelledby={`tab-${tab}`}>
				{tab === 'templates' && <TemplatePicker />}
				{tab === 'content' && <ContentTab />}
				{tab === 'style' && <StyleTab />}
				{tab === 'save' && <TemplateIOSection />}
			</div>
		</div>
	);
}

function ContentTab() {
	const { state } = useSharePic();
	return (
		<>
			<h2>Elemente</h2>
			{state.elements.length === 0 && <p className="hint">Noch nichts drauf. Füge unten dein erstes Element hinzu.</p>}
			{state.elements.map(element => (
				<ElementEditor key={element.id} element={element} isSelected={state.selectedElementId === element.id} />
			))}
			<AddElementButton />
		</>
	);
}

function StyleTab() {
	const { state, dispatch } = useSharePic();
	return (
		<>
			<EditorColorSet
				colorSets={colorSets}
				colorSet={state.colorSet}
				handleColorSet={event => dispatch({ type: 'SET_COLOR_SET', payload: colorSets.find(c => c.name === event.target.value) ?? colorSets[0] })}
			/>
			<EditorHighlightColor
				highlightColors={highlightColors}
				highlightColor={state.highlightColor}
				handleHighlightColor={event => dispatch({ type: 'SET_HIGHLIGHT_COLOR', payload: highlightColors.find(c => c.name === event.target.value) ?? highlightColors[0] })}
			/>
			<EditorBackgroundImage
				image={state.backgroundImage}
				handleBackgroundImage={dataUrl => dispatch({ type: 'SET_BACKGROUND_IMAGE', payload: dataUrl, uploaded: true })}
				photos={photos}
				handlePhoto={path => {
					dispatch({ type: 'SET_BACKGROUND_IMAGE', payload: path });
					// White logo and text stay readable on all of these photos
					dispatch({ type: 'SET_COLOR_SET', payload: colorSets.find(c => c.name === 'Black')! });
				}}
				handleFileDelete={() => dispatch({ type: 'SET_BACKGROUND_IMAGE', payload: null })}
			/>
			{state.backgroundImage && (
				<>
					<EditorBackgroundPosition
						position={state.backgroundPosition}
						handlePosition={event => dispatch({ type: 'SET_BACKGROUND_POSITION', payload: backgroundPositions.find(bp => bp.value === event.target.value) ?? backgroundPositions[0] })}
					/>
					<EditorBackgroundBlur blur={state.backgroundBlur} handleBlur={value => dispatch({ type: 'SET_BACKGROUND_BLUR', payload: value })} />
					<EditorBackgroundBrightness brightness={state.backgroundBrightness} handleBrightness={value => dispatch({ type: 'SET_BACKGROUND_BRIGHTNESS', payload: value })} />
				</>
			)}
		</>
	);
}
