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
import { Button } from '@/components/atoms/Button';
import { Icon } from '@/components/atoms/Icon';
import { Input } from '@/components/atoms/Input';
import { supabase } from '@/lib/supabase';
import { generateUUID } from '@/utils/uuid';
import { stateToTemplate, exportTemplateAsJson, saveCustomTemplateToStorage, loadCustomTemplatesFromStorage } from '@/utils/template-io';
import { submitTemplateForReview } from '@/utils/template-share';
import { uploadTemplateImages } from '@/utils/image-upload';
import './TemplateIOSection.scss';

type Status = { text: string; error?: boolean };

export function TemplateIOSection() {
	const { state, dispatch, customTemplates, setCustomTemplates, canvasConfig } = useSharePic();
	const [saveStatus, setSaveStatus] = useState<Status | null>(null);
	const [submitStatus, setSubmitStatus] = useState<Status | null>(null);
	const [message, setMessage] = useState('');
	const [submitting, setSubmitting] = useState(false);
	const type = canvasConfig.transparentBackground ? 'overlay' : 'sharepic';
	const isCustom = customTemplates.some(template => template.id === state.templateId);

	const toTemplate = (source = state) => stateToTemplate(
		{ ...source, templateName: source.templateName.trim() || 'Unbenannte Vorlage' },
		canvasConfig.width, canvasConfig.height, type,
	);

	const save = () => {
		// A built-in template is never overwritten, saving it creates a copy
		const source = isCustom ? state : { ...state, templateId: generateUUID() };
		try {
			saveCustomTemplateToStorage(toTemplate(source));
			if (!isCustom) dispatch({ type: 'SWITCH_TEMPLATE', payload: source });
			setCustomTemplates(loadCustomTemplatesFromStorage());
			setSaveStatus({ text: 'Gespeichert. Du findest sie unter „Vorlagen“.' });
		} catch {
			setSaveStatus({ text: 'Der Browserspeicher ist voll. Lösche eine eigene Vorlage oder exportiere als Datei.', error: true });
		}
	};

	const submit = async () => {
		setSubmitting(true);
		setSubmitStatus(null);
		try {
			const template = toTemplate();
			await uploadTemplateImages(template, 1200, 0.75);
			await submitTemplateForReview(template, message.trim() || undefined);
			setMessage('');
			setSubmitStatus({ text: 'Danke! Deine Vorlage ist eingereicht.' });
		} catch {
			setSubmitStatus({ text: 'Einreichen hat nicht geklappt. Prüf deine Verbindung und versuch es noch einmal.', error: true });
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<>
			<h2>Als eigene Vorlage speichern</h2>
			<p className="hint">Eigene Vorlagen bleiben in diesem Browser. Für ein anderes Gerät exportierst du sie als Datei.</p>
			<label className="field">
				Name
				<Input type="text" value={state.templateName} onChange={event => dispatch({ type: 'SET_TEMPLATE_NAME', payload: event.target.value })} placeholder="z. B. Aktiventreffen" />
			</label>
			{state.backgroundImageUploaded && <p className="hint">Dein hochgeladenes Hintergrundbild wird nicht mitgespeichert.</p>}
			<div className="save-actions">
				<Button onClick={save}><Icon name="save" size={18} />{isCustom ? 'Änderungen speichern' : 'Speichern'}</Button>
				<Button variant="outline" onClick={() => exportTemplateAsJson(toTemplate())}><Icon name="download" size={18} />Als Datei</Button>
			</div>
			<StatusText status={saveStatus} />

			{supabase && (
				<>
					<h2>Für alle vorschlagen</h2>
					<p className="hint">Deine Vorlage könnte auch anderen helfen? Reiche sie ein, dann prüfen wir, ob sie in die Sammlung kommt.</p>
					<label className="field">
						Notiz (optional)
						<textarea value={message} rows={3} onChange={event => setMessage(event.target.value)} placeholder="Wofür ist die Vorlage gedacht?" />
					</label>
					<Button variant="outline" onClick={submit} disabled={submitting}>{submitting ? 'Wird eingereicht …' : 'Einreichen'}</Button>
					<StatusText status={submitStatus} />
				</>
			)}
		</>
	);
}

function StatusText({ status }: { status: Status | null }) {
	return <p role="status" className={`save-status${status?.error ? ' form-error' : ''}`}>{status?.text}</p>;
}
