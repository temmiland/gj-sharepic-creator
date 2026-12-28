/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { SharePicState } from '@/types/sharepic-state';
import { deleteDrafts, writeLastDraft, writeTabDraft } from '@/utils/draft-storage';
import { stateToTemplate } from '@/utils/template-state';
import { useSharePic } from './useSharePic';

const SAVE_DELAY = 300;

const isSameDesign = (first: SharePicState, second: SharePicState) =>
	(Object.keys(first) as (keyof SharePicState)[]).every(field => field === 'selectedElementId' || first[field] === second[field]);

/** Saves the design while it is edited. The page identifies it within this tab. */
export function useEditorDraft(page: string, restored: boolean) {
	const { state, canvasConfig, canUndo, canRedo } = useSharePic();
	const [status, setStatus] = useState<'none' | 'saved' | 'failed'>(restored ? 'saved' : 'none');
	const pending = useRef<{ state: SharePicState; own: boolean } | null>(null);
	const previous = useRef(state);
	// Without any steps, the design was only opened from a link and must not replace the user's last draft
	const own = canUndo || canRedo;

	const save = useCallback(() => {
		if (!pending.current) return;
		const draft = stateToTemplate(pending.current.state, canvasConfig);
		try {
			writeTabDraft(page, draft);
		} catch {
			// Only needed for a reload, where the last draft helps as well
		}
		if (pending.current.own) {
			try {
				writeLastDraft(draft);
				setStatus('saved');
			} catch {
				// Stays pending and is tried again with the next change
				setStatus('failed');
				return;
			}
		}
		pending.current = null;
	}, [page, canvasConfig]);

	useLayoutEffect(() => {
		if (!isSameDesign(previous.current, state)) pending.current = { state, own };
		previous.current = state;
		if (!pending.current) return;
		const timer = setTimeout(save, SAVE_DELAY);
		return () => clearTimeout(timer);
	}, [state, own, save]);

	// Phones close pages in the background without any further notice
	useLayoutEffect(() => {
		const handleVisibility = () => { if (document.hidden) save(); };
		document.addEventListener('visibilitychange', handleVisibility);
		window.addEventListener('pagehide', save);
		return () => {
			document.removeEventListener('visibilitychange', handleVisibility);
			window.removeEventListener('pagehide', save);
			save();
		};
	}, [save]);

	useEffect(() => {
		if (status !== 'failed') return;
		const warn = (event: BeforeUnloadEvent) => event.preventDefault();
		window.addEventListener('beforeunload', warn);
		return () => window.removeEventListener('beforeunload', warn);
	}, [status]);

	const deleteDraft = useCallback(() => {
		pending.current = null;
		deleteDrafts(canvasConfig.templateType);
		setStatus('none');
	}, [canvasConfig.templateType]);

	return { status, deleteDraft };
}
