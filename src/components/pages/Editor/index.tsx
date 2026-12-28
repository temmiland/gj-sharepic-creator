/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { EditorWorkspace } from '@/components/organisms/EditorWorkspace';
import { getCanvasConfig } from '@/constants/canvas';
import { getGallery } from '@/constants/templates';
import { SharePicProvider } from '@/context/SharePicProvider';
import { useHistoryEntry } from '@/hooks/useHistoryEntry';
import type { TemplateType } from '@/types/template';
import { readLastDraft, readTabDraft } from '@/utils/draft-storage';
import { loadCustomTemplates } from '@/utils/template-storage';

/**
 * Editor for one format. ?vorlage= opens a template from the gallery or a saved one, ?id= and ?t= a shared one.
 * Without them it continues with the last draft.
 */
export function Editor({ type }: { type: TemplateType }) {
	const [params] = useSearchParams();
	const entry = useHistoryEntry();
	const templateId = params.get('vorlage');
	const isShared = params.has('id') || params.has('t');
	const page = `${entry}:${type}:${templateId ?? ''}`;

	const draft = useMemo(() => {
		if (isShared) return null;
		return readTabDraft(page) ?? (templateId ? null : readLastDraft(type));
	}, [isShared, page, templateId, type]);
	const linkedTemplate = useMemo(
		() => [...getGallery(type), ...loadCustomTemplates()].find(template => template.id === templateId && template.templateType === type),
		[type, templateId],
	);

	return (
		<SharePicProvider key={page} canvasConfig={getCanvasConfig(type)} initialTemplate={draft ?? linkedTemplate ?? getGallery(type)[0]}>
			<EditorWorkspace page={page} restored={!!draft} startTab={draft || linkedTemplate ? 'content' : 'templates'} />
		</SharePicProvider>
	);
}
