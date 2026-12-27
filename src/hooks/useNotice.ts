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
import type { Notice } from '@/types/notice';

/** A message that disappears by itself. Errors stay longer. */
export function useNotice() {
	const [notice, setNotice] = useState<Notice | null>(null);

	useEffect(() => {
		if (!notice) return;
		const timer = setTimeout(() => setNotice(null), notice.error ? 8000 : 4000);
		return () => clearTimeout(timer);
	}, [notice]);

	return [notice, setNotice] as const;
}
