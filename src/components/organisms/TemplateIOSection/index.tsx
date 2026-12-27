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
import { Button } from '@/components/atoms/Button';
import { Icon } from '@/components/atoms/Icon';
import { Input } from '@/components/atoms/Input';
import { StatusText } from '@/components/atoms/StatusText';
import { SuggestTemplateForm } from '@/components/molecules/SuggestTemplateForm';
import { useSharePic } from '@/hooks/useSharePic';
import { hasServer } from '@/services/supabase';
import { uploadTemplateImages } from '@/services/template-images';
import { submitTemplateForReview } from '@/services/templates';
import type { Notice } from '@/types/notice';
import type { SharePicState } from '@/types/sharepic-state';
import { exportTemplateAsJson } from '@/utils/template-file';
import { stateToTemplate } from '@/utils/template-state';
import { generateUUID } from '@/utils/uuid';
import './TemplateIOSection.scss';

/** Saves the design as a template: in the browser, as a file or as a suggestion for everyone. */
export function TemplateIOSection() {
	const { state, dispatch, customTemplates, saveCustomTemplate, canvasConfig } = useSharePic();
	const [status, setStatus] = useState<Notice | null>(null);
	const isCustom = customTemplates.some(({ id }) => id === state.templateId);

	const toTemplate = (source: SharePicState) => stateToTemplate({ ...source, templateName: source.templateName.trim() || 'Unbenannte Vorlage' }, canvasConfig);

	const save = () => {
		// A built-in template is never overwritten, saving it creates a copy
		const source = isCustom ? state : { ...state, templateId: generateUUID() };
		try {
			saveCustomTemplate(toTemplate(source));
			if (!isCustom) dispatch({ type: 'SWITCH_TEMPLATE', payload: source });
			setStatus({ text: 'Gespeichert. Du findest sie unter „Vorlagen“.' });
		} catch {
			setStatus({ text: 'Der Browserspeicher ist voll. Lösche eine eigene Vorlage oder exportiere als Datei.', error: true });
		}
	};

	const suggest = async (message: string) => {
		const template = await uploadTemplateImages(toTemplate(state), 1200, 0.75);
		await submitTemplateForReview(template, message);
	};

	return (
		<>
			<h2>Als eigene Vorlage speichern</h2>
			<p className="hint">Eigene Vorlagen bleiben in diesem Browser. Für ein anderes Gerät exportierst du sie als Datei.</p>
			<label className="field">
				Name
				<Input type="text" value={state.templateName} onChange={event => dispatch({ type: 'SET_TEMPLATE_NAME', payload: event.target.value })} placeholder="z. B. Aktiventreffen" />
			</label>
			{state.backgroundImageUploaded && <p className="hint">Dein Hintergrundbild ist in der Vorlage und der Datei enthalten.</p>}
			<div className="save-actions">
				<Button onClick={save}><Icon name="save" size={18} />{isCustom ? 'Änderungen speichern' : 'Speichern'}</Button>
				<Button variant="outline" onClick={() => exportTemplateAsJson(toTemplate(state))}><Icon name="download" size={18} />Als Datei</Button>
			</div>
			<StatusText status={status} />

			{hasServer && (
				<>
					<h2>Für alle vorschlagen</h2>
					<p className="hint">Beim Einreichen werden auch eigene Bilder hochgeladen. Wir prüfen die Vorlage vor der Veröffentlichung.</p>
					<SuggestTemplateForm onSubmit={suggest} />
				</>
			)}
		</>
	);
}
