/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useContext } from 'react';
import { SharePicContext, type SharePicContextValue } from '@/context/sharepic-context';

export function useSharePic(): SharePicContextValue {
	const context = useContext(SharePicContext);
	if (!context) throw new Error('useSharePic must be used within a SharePicProvider');
	return context;
}
