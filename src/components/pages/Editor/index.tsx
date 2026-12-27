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
import type { TemplateType } from '@/types/template';
import { loadCustomTemplates } from '@/utils/template-storage';

/** Editor for one format. ?vorlage= opens a template from the gallery or a saved one. */
export function Editor({ type }: { type: TemplateType }) {
	const [params] = useSearchParams();
	const templateId = params.get('vorlage');
	const linkedTemplate = useMemo(
		() => [...getGallery(type), ...loadCustomTemplates()].find(template => template.id === templateId && template.templateType === type),
		[type, templateId],
	);

	return (
		<SharePicProvider key={`${type}-${templateId}`} canvasConfig={getCanvasConfig(type)} initialTemplate={linkedTemplate ?? getGallery(type)[0]}>
			<EditorWorkspace startTab={linkedTemplate ? 'content' : 'templates'} />
		</SharePicProvider>
	);
}
