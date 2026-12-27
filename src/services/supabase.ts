/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Without a server, templates are shared inside the link and can't be submitted. */
export const hasServer = !!url && !!key;

let client: SupabaseClient | undefined;

/** Loads the client on first use, so the editor doesn't have to wait for it. */
export async function getSupabase(): Promise<SupabaseClient> {
	if (!url || !key) throw new Error('Supabase is not configured');
	const { createClient } = await import('@supabase/supabase-js');
	return client ??= createClient(url, key);
}
