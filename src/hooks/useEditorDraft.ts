import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CanvasConfig } from '@/constants/canvas';
import type { TemplateType } from '@/types/template';
import type { SharePicState } from '@/types/sharepic-state';
import { stateToTemplate } from '@/utils/template-state';
import { parseTemplate } from '@/utils/template-validation';

const lastDraft = (type: TemplateType) => `gj-last-draft:${type}`;

export function readDraft(key: string, type: TemplateType, allowLast: boolean) {
	try {
		const draft = parseTemplate(JSON.parse(sessionStorage.getItem(key) ?? 'null'));
		if (draft?.templateType === type) return draft;
	} catch {
		if (!allowLast) return null;
	}
	if (!allowLast) return null;
	try {
		const draft = parseTemplate(JSON.parse(localStorage.getItem(lastDraft(type)) ?? 'null'));
		return draft?.templateType === type ? draft : null;
	} catch { return null; }
}

export function useEditorDraft(key: string, state: SharePicState, config: CanvasConfig, restored: boolean) {
	const [status, setStatus] = useState<'idle' | 'restored' | 'saved' | 'failed'>(restored ? 'restored' : 'idle');
	const pending = useRef<SharePicState | null>(null);
	const previous = useRef(state);

	const flush = useCallback(() => {
		if (!pending.current) return;
		const json = JSON.stringify(stateToTemplate(pending.current, config));
		try { sessionStorage.setItem(key, json); } catch { setStatus('failed'); }
		try {
			localStorage.setItem(lastDraft(config.templateType), json);
			pending.current = null;
			setStatus('saved');
		} catch {
			setStatus('failed');
		}
	}, [key, config]);

	useLayoutEffect(() => {
		const onVisibility = () => { if (document.hidden) flush(); };
		document.addEventListener('visibilitychange', onVisibility);
		window.addEventListener('pagehide', flush);
		return () => {
			document.removeEventListener('visibilitychange', onVisibility);
			window.removeEventListener('pagehide', flush);
			flush();
		};
	}, [flush]);

	useLayoutEffect(() => {
		const last = previous.current;
		previous.current = state;
		if (Object.keys(state).some(field => field !== 'selectedElementId' && last[field as keyof SharePicState] !== state[field as keyof SharePicState])) {
			pending.current = state;
		}
		if (!pending.current) return;
		const timer = window.setTimeout(flush, 300);
		return () => window.clearTimeout(timer);
	}, [state, flush]);

	useEffect(() => {
		if (status !== 'failed') return;
		const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = true; };
		window.addEventListener('beforeunload', warn);
		return () => window.removeEventListener('beforeunload', warn);
	}, [status]);
	return status;
}
