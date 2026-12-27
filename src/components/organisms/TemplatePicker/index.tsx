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
import { FormError } from '@/components/atoms/FormError';
import { ToolButton } from '@/components/atoms/ToolButton';
import { FileInput } from '@/components/molecules/FileInput';
import { TemplatePreview } from '@/components/organisms/TemplatePreview';
import { getGallery, retiredTemplateIds } from '@/constants/templates';
import { useServerTemplates } from '@/hooks/useServerTemplates';
import { useSharePic } from '@/hooks/useSharePic';
import { copyTemplateLink } from '@/services/share-link';
import type { SharePicTemplate } from '@/types/template';
import { exportTemplateAsJson, importTemplateFromFile } from '@/utils/template-file';
import { templateToState } from '@/utils/template-state';
import { independentCopy } from '@/utils/template-storage';
import './TemplatePicker.scss';

export function TemplatePicker() {
	const { state, dispatch, customTemplates, saveCustomTemplate, removeCustomTemplate, canvasConfig: { templateType } } = useSharePic();
	const gallery = getGallery(templateType);
	const knownIds = [...gallery.map(({ id }) => id), ...retiredTemplateIds];
	const templates = [...gallery, ...useServerTemplates(templateType).filter(({ id }) => !knownIds.includes(id))];
	const ownTemplates = customTemplates.filter(template => template.templateType === templateType);
	const [error, setError] = useState<string | null>(null);
	const [importError, setImportError] = useState<string | null>(null);
	const [copiedId, setCopiedId] = useState<string | null>(null);

	const select = (template: SharePicTemplate) => dispatch({ type: 'SWITCH_TEMPLATE', payload: templateToState(template) });

	const importFile = async (file: File) => {
		setImportError(null);
		try {
			const template = independentCopy(await importTemplateFromFile(file, templateType));
			saveCustomTemplate(template);
			select(template);
		} catch (error) {
			setImportError(error instanceof DOMException ? 'Der Browserspeicher ist voll. Lösche eine eigene Vorlage und versuch es noch einmal.' : (error as Error).message);
		}
	};

	const share = async (template: SharePicTemplate) => {
		const error = await copyTemplateLink(template);
		setError(error);
		if (error) return;
		setCopiedId(template.id);
		setTimeout(() => setCopiedId(null), 2000);
	};

	const remove = ({ id, name }: SharePicTemplate) => {
		if (!window.confirm(`„${name}“ endgültig löschen?`)) return;
		try {
			removeCustomTemplate(id);
		} catch {
			setError('Die Vorlage konnte nicht gelöscht werden.');
		}
	};

	const renderCard = (template: SharePicTemplate) => (
		<button type="button" className="template-card" aria-label={template.name} aria-pressed={state.templateId === template.id} onClick={() => select(template)}>
			<TemplatePreview template={template} />
			<span>{template.name}</span>
		</button>
	);

	return (
		<>
			<FormError>{error}</FormError>
			{ownTemplates.length > 0 && (
				<>
					<h2>Eigene Vorlagen</h2>
					<ul className="template-grid">
						{ownTemplates.map(template => (
							<li key={template.id}>
								{renderCard(template)}
								<div className="template-card__actions">
									<ToolButton icon={copiedId === template.id ? 'check' : 'share'} iconSize={17} label={`Link zu ${template.name} kopieren`} title="Link kopieren" onClick={() => share(template)} />
									<ToolButton icon="download" iconSize={17} label={`${template.name} als Datei exportieren`} title="Als Datei exportieren" onClick={() => exportTemplateAsJson(template)} />
									<ToolButton icon="trash" iconSize={17} label={`${template.name} löschen`} title="Löschen" danger onClick={() => remove(template)} />
								</div>
							</li>
						))}
					</ul>
				</>
			)}
			<h2>Vorlage wählen</h2>
			<ul className="template-grid">
				{templates.map(template => <li key={template.id}>{renderCard(template)}</li>)}
			</ul>
			<h2>Vorlage importieren</h2>
			<p className="hint">Du hast eine Vorlage als JSON-Datei bekommen? Öffne sie hier.</p>
			<FileInput accept=".json,application/json" onFile={importFile}>Datei auswählen</FileInput>
			<FormError>{importError}</FormError>
		</>
	);
}
