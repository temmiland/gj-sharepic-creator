/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useEffect, useState } from 'react';
import { hasServer } from '@/services/supabase';
import { loadServerTemplates } from '@/services/templates';
import type { SharePicTemplate, TemplateType } from '@/types/template';

/** Additional templates from the server. Empty while loading, without a server or if it can't be reached. */
export function useServerTemplates(type: TemplateType): SharePicTemplate[] {
	const [templates, setTemplates] = useState<SharePicTemplate[]>([]);

	useEffect(() => {
		if (!hasServer) return;
		let active = true;
		loadServerTemplates(type)
			.then(loaded => { if (active) setTemplates(loaded); })
			.catch(error => console.error('Failed to load server templates:', error));
		return () => { active = false; };
	}, [type]);

	return templates;
}
