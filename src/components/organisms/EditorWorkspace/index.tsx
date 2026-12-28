/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router';
import { ErrorBoundary } from '@/components/atoms/ErrorBoundary';
import { Icon } from '@/components/atoms/Icon';
import { ZoomControl } from '@/components/molecules/ZoomControl';
import { Artwork } from '@/components/organisms/Artwork';
import { EditableArtwork } from '@/components/organisms/EditableArtwork';
import { EditorPanel, type EditorTab } from '@/components/organisms/EditorPanel';
import { EditorToolbar } from '@/components/organisms/EditorToolbar';
import { FullscreenPreview } from '@/components/organisms/FullscreenPreview';
import { SelectionBar } from '@/components/organisms/SelectionBar';
import { SHARED_DAYS } from '@/constants/retention';
import { useEditorDraft } from '@/hooks/useEditorDraft';
import { useFitScale } from '@/hooks/useFitScale';
import { useKeyboardViewport } from '@/hooks/useKeyboardViewport';
import { useNotice } from '@/hooks/useNotice';
import { useSharedTemplate } from '@/hooks/useSharedTemplate';
import { useSharePic } from '@/hooks/useSharePic';
import { copyTemplateLink } from '@/services/share-link';
import { hasServer } from '@/services/supabase';
import type { SharePicTemplate } from '@/types/template';
import { downloadBlob } from '@/utils/download';
import { EXPORT_SCALE, exportArtwork } from '@/utils/export-artwork';
import { stateToTemplate, templateToState } from '@/utils/template-state';
import { toOwnTemplate } from '@/utils/template-storage';
import './EditorWorkspace.scss';

const isOnElement = (event: React.SyntheticEvent) => !!(event.target as Element).closest('.template-element');

/** Stage and settings of the editor. */
export function EditorWorkspace({ page, startTab, restored }: { page: string; startTab: EditorTab; restored: boolean }) {
	const { state, dispatch, saveCustomTemplate, canvasConfig } = useSharePic();
	const { width, height, transparentBackground, templateType } = canvasConfig;
	const { status: draftStatus, deleteDraft } = useEditorDraft(page, restored);
	const navigate = useNavigate();
	const [tab, setTab] = useState<EditorTab>(startTab);
	const [busy, setBusy] = useState<'download' | 'share' | null>(null);
	const [fullscreen, setFullscreen] = useState(false);
	const [collapsed, setCollapsed] = useState(false);
	const [split, setSplit] = useState(54);
	const [notice, setNotice] = useNotice();
	const [zoom, setZoom] = useState(1);
	const { area, scale: fit } = useFitScale(width, height);
	const scale = fit * zoom;
	const workspace = useRef<HTMLDivElement>(null);
	const viewport = useRef<HTMLDivElement>(null);
	const exportArea = useRef<HTMLDivElement>(null);
	useKeyboardViewport(workspace);

	useLayoutEffect(() => {
		if (restored) setNotice({ text: 'Entwurf wiederhergestellt' });
	}, [restored, setNotice]);

	// Keeps the middle of the sheet in view
	useLayoutEffect(() => {
		const view = viewport.current!;
		view.scrollLeft = (view.scrollWidth - view.clientWidth) / 2;
		view.scrollTop = (view.scrollHeight - view.clientHeight) / 2;
	}, [scale]);

	const openShared = useCallback((template: SharePicTemplate | null) => {
		if (!template) {
			setNotice({ text: 'Die geteilte Vorlage konnte nicht geladen werden. Vielleicht ist der Link abgelaufen.', error: true });
			return;
		}
		const own = toOwnTemplate(template);
		dispatch({ type: 'LOAD_TEMPLATE', payload: templateToState(own) });
		setTab('content');
		try {
			saveCustomTemplate(own);
		} catch {
			setNotice({ text: 'Vorlage geladen, aber der Browserspeicher ist voll.', error: true });
		}
	}, [dispatch, saveCustomTemplate, setNotice]);
	useSharedTemplate(templateType, openShared);

	const download = async () => {
		setBusy('download');
		try {
			// The unscaled copy never shows selection handles
			const image = await exportArtwork(exportArea.current!.firstElementChild as HTMLElement, canvasConfig);
			const time = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
			downloadBlob(image, `gj-${templateType === 'overlay' ? 'story-overlay' : 'sharepic'}-${time}.png`);
			setNotice({ text: `Heruntergeladen in ${width * EXPORT_SCALE} × ${height * EXPORT_SCALE} px` });
		} catch {
			setNotice({ text: 'Das Bild konnte nicht erstellt werden. Versuch es noch einmal.', error: true });
		}
		setBusy(null);
	};

	const share = async () => {
		setBusy('share');
		const error = await copyTemplateLink(stateToTemplate(state, canvasConfig));
		if (error) setNotice({ text: error, error: true });
		else setNotice({ text: hasServer ? `Link kopiert. Er gilt ${SHARED_DAYS} Tage.` : 'Link kopiert' });
		setBusy(null);
	};

	const startOver = () => {
		if (!window.confirm('Entwurf löschen und neu anfangen? Deine gespeicherten Vorlagen bleiben erhalten.')) return;
		deleteDraft();
		// A new history entry opens the editor without the draft
		navigate({ search: '' }, { replace: true });
	};

	const editSelected = () => {
		// The field to focus only exists once the tab is open
		flushSync(() => { setTab('content'); setCollapsed(false); });
		workspace.current!.querySelector<HTMLElement>('.element-editor--selected :is(textarea, input)')?.focus();
	};

	return (
		<div className={`editor${collapsed ? ' editor--collapsed' : ''}`} ref={workspace} style={{ '--split': `${split}%` } as React.CSSProperties}>
			<div className="editor__stage">
				<EditorToolbar busy={busy} onFullscreen={() => setFullscreen(true)} onShare={share} onDownload={download}
					collapsed={collapsed} onTogglePanel={() => setCollapsed(!collapsed)} />
				{draftStatus === 'failed' && <p className="editor__draft-error" role="alert">Entwurf nicht gesichert. Bitte als Datei speichern.</p>}
				<div
					className="editor__area"
					onPointerDown={event => { if (event.target === viewport.current) dispatch({ type: 'SELECT_ELEMENT', payload: null }); }}
					onClick={event => { if (isOnElement(event)) setTab('content'); }}
					onDoubleClick={event => { if (isOnElement(event)) editSelected(); }}
				>
					<div className="editor__measure" ref={area} />
					{/* zoom instead of transform: the hit area shrinks with the canvas, which iOS Safari needs */}
					<div className="editor__viewport" ref={viewport}>
						<div className={`editor__canvas${transparentBackground ? ' checkerboard' : ''}`} style={{ zoom: scale, '--scale': scale } as React.CSSProperties}>
							<ErrorBoundary><EditableArtwork /></ErrorBoundary>
						</div>
					</div>
				</div>
				<div className="editor__bottom">
					<SelectionBar onEdit={editSelected} />
					<ZoomControl zoom={zoom} onChange={setZoom} />
				</div>
				<div className="editor__notice" role="status">
					{notice && <p className={notice.error ? 'is-error' : ''}>{!notice.error && <Icon name="check" size={18} />}{notice.text}</p>}
				</div>
			</div>

			<div className="editor__tools" hidden={collapsed}>
				<div className="editor__grip" role="separator" aria-label="Höhe der Vorschau" aria-valuemin={35} aria-valuemax={75} aria-valuenow={split} tabIndex={0}
					onPointerDown={event => event.currentTarget.setPointerCapture(event.pointerId)}
					onPointerMove={event => {
						if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
						const { top, height } = workspace.current!.getBoundingClientRect();
						setSplit(Math.max(35, Math.min(75, Math.round((event.clientY - top) / height * 100))));
					}}
					onKeyDown={event => {
						if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
						event.preventDefault();
						setSplit(Math.max(35, Math.min(75, split + (event.key === 'ArrowUp' ? -5 : 5))));
					}} />
				<EditorPanel tab={tab} onTabChange={setTab} onDeleteDraft={draftStatus === 'saved' ? startOver : undefined} />
			</div>

			<div className="editor__export" ref={exportArea} aria-hidden="true">
				<Artwork state={state} canvasConfig={canvasConfig} />
			</div>

			{fullscreen && <FullscreenPreview onClose={() => setFullscreen(false)} />}
		</div>
	);
}
