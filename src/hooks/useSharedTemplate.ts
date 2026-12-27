/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useEffect } from 'react';
import { hasServer } from '@/services/supabase';
import { loadSharedTemplate } from '@/services/templates';
import type { SharePicTemplate, TemplateType } from '@/types/template';
import { decodeTemplateFromUrl } from '@/utils/template-url';

/**
 * Opens a shared link once. It carries either a server id or, without a server, the whole template.
 * onLoad gets null if the link is broken or belongs to the other format. It must be stable.
 */
export function useSharedTemplate(type: TemplateType, onLoad: (template: SharePicTemplate | null) => void) {
	useEffect(() => {
		const params = new URLSearchParams(window.location.search);
		const id = params.get('id');
		if (!id && !params.has('t')) return;
		let active = true;
		const load = async () => {
			const shared = id && hasServer ? await loadSharedTemplate(id).catch(() => null) : null;
			if (!active) return;
			const template = shared ?? decodeTemplateFromUrl();
			if (template?.templateType !== type) return onLoad(null);
			onLoad(template);
			window.history.replaceState(window.history.state, '', window.location.pathname);
		};
		load();
		return () => { active = false; };
	}, [type, onLoad]);
}
