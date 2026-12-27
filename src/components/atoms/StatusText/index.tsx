/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { Notice } from '@/types/notice';
import './StatusText.scss';

/** Stays in the page while empty, otherwise screen readers miss the message. */
export function StatusText({ status }: { status: Notice | null }) {
	return <p role="status" className={`status-text${status?.error ? ' status-text--error' : ''}`}>{status?.text}</p>;
}
