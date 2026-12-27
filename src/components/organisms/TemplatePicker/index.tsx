/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useState } from 'react';
import { useSharePic } from '@/context/SharePicContext';
import { Icon } from '@/components/atoms/Icon';
import { FileInput } from '@/components/atoms/Input';
import { TemplatePreview } from '@/components/organisms/TemplatePreview';
import { sharepicTemplates, storyTemplates } from '@/constants/gallery';
import { defaultTemplates } from '@/constants/default-templates';
import { defaultStoryTemplates } from '@/constants/default-story-templates';
import { useDefaultTemplates } from '@/hooks/useDefaultTemplates';
import { loadCustomTemplatesFromStorage, removeCustomTemplateFromStorage, saveCustomTemplateToStorage, importTemplateFromFile, templateToState, exportTemplateAsJson } from '@/utils/template-io';
import { copyTemplateLink } from '@/utils/template-share';
import type { SharePicTemplate } from '@/types/template';
import './TemplatePicker.scss';

const NO_TEMPLATES: SharePicTemplate[] = [];

export function TemplatePicker() {
	const { state, dispatch, customTemplates, setCustomTemplates, canvasConfig } = useSharePic();
	const type = canvasConfig.transparentBackground ? 'overlay' : 'sharepic';
	const [gallery, replaced] = type === 'overlay' ? [storyTemplates, defaultStoryTemplates] : [sharepicTemplates, defaultTemplates];
	// The server still holds the former defaults. The gallery covers them, so only additional templates are shown.
	const served = useDefaultTemplates(type, NO_TEMPLATES);
	const templates = [...gallery, ...served.filter(template => ![...gallery, ...replaced].some(({ id }) => id === template.id))];
	const custom = customTemplates.filter(template => template.templateType === type);
	const [error, setError] = useState<string | null>(null);
	const [copiedId, setCopiedId] = useState<string | null>(null);

	const select = (template: SharePicTemplate) => dispatch({ type: 'SWITCH_TEMPLATE', payload: templateToState(template) });

	const importFile = async (file: File) => {
		setError(null);
		try {
			const template = await importTemplateFromFile(file, type);
			saveCustomTemplateToStorage(template);
			setCustomTemplates(loadCustomTemplatesFromStorage());
			select(template);
		} catch (err) {
			setError(err instanceof DOMException ? 'Der Browserspeicher ist voll. Lösche eine eigene Vorlage und versuch es noch einmal.' : (err as Error).message);
		}
	};

	const share = async (template: SharePicTemplate) => {
		setError(null);
		try {
			await copyTemplateLink(template);
			setCopiedId(template.id);
			setTimeout(() => setCopiedId(null), 2000);
		} catch (err) {
			setError(err instanceof Error && err.message.startsWith('Ohne Server') ? err.message : 'Der Link konnte nicht kopiert werden.');
		}
	};

	const remove = (template: SharePicTemplate) => {
		if (!window.confirm(`„${template.name}“ endgültig löschen?`)) return;
		removeCustomTemplateFromStorage(template.id);
		setCustomTemplates(loadCustomTemplatesFromStorage());
	};

	const card = (template: SharePicTemplate) => (
		<button type="button" className="template-card" aria-pressed={state.templateId === template.id} onClick={() => select(template)}>
			<TemplatePreview template={template} />
			<span>{template.name}</span>
		</button>
	);

	return (
		<>
			{custom.length > 0 && (
				<>
					<h2>Eigene Vorlagen</h2>
					<ul className="template-grid">
						{custom.map(template => (
							<li key={template.id}>
								{card(template)}
								<div className="template-card__actions">
									<button type="button" className="tool-button" aria-label={`Link zu ${template.name} kopieren`} title="Link kopieren" onClick={() => share(template)}><Icon name={copiedId === template.id ? 'check' : 'share'} size={17} /></button>
									<button type="button" className="tool-button" aria-label={`${template.name} als Datei exportieren`} title="Als Datei exportieren" onClick={() => exportTemplateAsJson(template)}><Icon name="download" size={17} /></button>
									<button type="button" className="tool-button tool-button--danger" aria-label={`${template.name} löschen`} title="Löschen" onClick={() => remove(template)}><Icon name="trash" size={17} /></button>
								</div>
							</li>
						))}
					</ul>
				</>
			)}
			<h2>Vorlage wählen</h2>
			<ul className="template-grid">
				{templates.map(template => <li key={template.id}>{card(template)}</li>)}
			</ul>
			<h2>Vorlage importieren</h2>
			<p className="hint">Du hast eine Vorlage als JSON-Datei bekommen? Öffne sie hier.</p>
			<FileInput accept=".json,application/json" onFile={importFile}>Datei auswählen</FileInput>
			{error && <p className="form-error template-error" role="alert">{error}</p>}
		</>
	);
}
