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
import { StatusText } from '@/components/atoms/StatusText';
import type { Notice } from '@/types/notice';

/** onSubmit rejects if the template couldn't be sent. The note stays in the field then. */
export function SuggestTemplateForm({ onSubmit }: { onSubmit: (message: string) => Promise<void> }) {
	const [message, setMessage] = useState('');
	const [submitting, setSubmitting] = useState(false);
	const [status, setStatus] = useState<Notice | null>(null);

	const submit = async () => {
		setSubmitting(true);
		setStatus(null);
		try {
			await onSubmit(message);
			setMessage('');
			setStatus({ text: 'Danke! Deine Vorlage ist eingereicht.' });
		} catch {
			setStatus({ text: 'Einreichen hat nicht geklappt. Prüf deine Verbindung und versuch es noch einmal.', error: true });
		}
		setSubmitting(false);
	};

	return (
		<>
			<label className="field">
				Notiz (optional)
				<textarea value={message} rows={3} onChange={event => setMessage(event.target.value)} placeholder="Wofür ist die Vorlage gedacht?" />
			</label>
			<Button variant="outline" onClick={submit} disabled={submitting}>{submitting ? 'Wird eingereicht …' : 'Einreichen'}</Button>
			<StatusText status={status} />
		</>
	);
}
