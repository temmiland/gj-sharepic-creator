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
import { useLocation } from 'react-router';
import { generateUUID } from '@/utils/uuid';

/**
 * Identifies the current entry in the browser history. It stays the same after a reload or going back,
 * but not when the address is opened again.
 */
export function useHistoryEntry(): string {
	const { key } = useLocation();
	return useMemo(() => {
		if (key !== 'default') return key;
		// The router names every first page "default", so that one gets its own mark
		const state = window.history.state;
		if (state?.entry) return state.entry;
		const entry = generateUUID();
		window.history.replaceState({ ...state, entry }, '');
		return entry;
	}, [key]);
}
