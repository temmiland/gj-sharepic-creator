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
import { Icon } from '@/components/atoms/Icon';
import { DraftStatus } from '@/components/molecules/DraftStatus';
import { ElementList } from '@/components/organisms/ElementList';
import { StyleSettings } from '@/components/organisms/StyleSettings';
import { TemplateIOSection } from '@/components/organisms/TemplateIOSection';
import { TemplatePicker } from '@/components/organisms/TemplatePicker';
import './EditorPanel.scss';

const tabs = [
	{ id: 'templates', label: 'Vorlagen', icon: 'grid', Content: TemplatePicker },
	{ id: 'content', label: 'Inhalt', icon: 'layers', Content: ElementList },
	{ id: 'style', label: 'Stil', icon: 'style', Content: StyleSettings },
	{ id: 'save', label: 'Speichern', icon: 'save', Content: TemplateIOSection },
] as const;

export type EditorTab = typeof tabs[number]['id'];

type EditorPanelProps = {
	tab: EditorTab;
	onTabChange: (tab: EditorTab) => void;
	/** Missing while there is no draft */
	onDeleteDraft?: () => void;
};

export function EditorPanel({ tab, onTabChange, onDeleteDraft }: EditorPanelProps) {
	const panel = useRef<HTMLDivElement>(null);
	const current = tabs.findIndex(({ id }) => id === tab);
	const { Content } = tabs[current];

	// An open element scrolls to itself
	useEffect(() => {
		if (!panel.current!.querySelector('.element-editor--selected')) panel.current!.scrollTop = 0;
	}, [tab]);

	const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
		const target = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: tabs.length - 1 }[event.key];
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
				{tabs.map(({ id, label, icon }) => (
					<button
						key={id} type="button" role="tab" id={`tab-${id}`} aria-controls="editor-panel"
						aria-selected={tab === id} tabIndex={tab === id ? 0 : -1}
						onClick={() => onTabChange(id)}
					>
						<Icon name={icon} size={20} />{label}
					</button>
				))}
			</div>
			<div className="panel__content" ref={panel} role="tabpanel" id="editor-panel" aria-labelledby={`tab-${tab}`}>
				<Content />
				{tab === 'save' && onDeleteDraft && <DraftStatus onDelete={onDeleteDraft} />}
			</div>
		</div>
	);
}
