/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useCallback, useState } from 'react';
import type { SharePicTemplate } from '@/types/template';
import * as storage from '@/utils/template-storage';

/** Templates the user saved in this browser */
export function useCustomTemplates() {
	const [customTemplates, setCustomTemplates] = useState(storage.loadCustomTemplates);

	const saveCustomTemplate = useCallback((template: SharePicTemplate) => {
		storage.saveCustomTemplate(template);
		setCustomTemplates(storage.loadCustomTemplates());
	}, []);

	const removeCustomTemplate = useCallback((id: string) => {
		storage.removeCustomTemplate(id);
		setCustomTemplates(storage.loadCustomTemplates());
	}, []);

	return { customTemplates, saveCustomTemplate, removeCustomTemplate };
}
