/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useSearchParams } from 'react-router';
import { domToBlob } from 'modern-screenshot';
import { Button } from '@/components/atoms/Button';
import { ErrorBoundary } from '@/components/atoms/ErrorBoundary';
import { Icon } from '@/components/atoms/Icon';
import { SelectionBar } from '@/components/molecules/SelectionBar';
import { Artwork, TemplateRenderer } from '@/components/organisms/TemplateRenderer';
import { TemplateEditor, type EditorTab } from '@/components/organisms/TemplateEditor';
import { SharePicProvider, useSharePic } from '@/context/SharePicContext';
import { SHAREPIC_CANVAS_CONFIG, STORY_CANVAS_CONFIG } from '@/constants/canvas';
import { sharepicTemplates, storyTemplates } from '@/constants/gallery';
import { templateToState, decodeTemplateFromUrl, saveCustomTemplateToStorage, loadCustomTemplatesFromStorage, stateToTemplate } from '@/utils/template-io';
import { copyTemplateLink, loadTemplateFromSupabase } from '@/utils/template-share';
import './GjSharePicGenerator.scss';

const EXPORT_SCALE = 3;

type Notice = { text: string; error?: boolean };

export function GjSharePicGenerator({ story = false }: { story?: boolean }) {
	const [params] = useSearchParams();
	const templateId = params.get('vorlage');
	const gallery = story ? storyTemplates : sharepicTemplates;
	const linkedTemplate = [...gallery, ...loadCustomTemplatesFromStorage()].find(template => template.id === templateId && template.templateType === (story ? 'overlay' : 'sharepic'));

	return (
		<SharePicProvider
			key={`${story}-${templateId}`}
			canvasConfig={story ? STORY_CANVAS_CONFIG : SHAREPIC_CANVAS_CONFIG}
			initialTemplate={linkedTemplate ?? gallery[0]}
		>
			<Editor story={story} startTab={linkedTemplate ? 'content' : 'templates'} />
		</SharePicProvider>
	);
}

function Editor({ story, startTab }: { story: boolean; startTab: EditorTab }) {
	const { state, dispatch, setCustomTemplates, canvasConfig, canUndo, canRedo, undo, redo } = useSharePic();
	const { width, height, transparentBackground } = canvasConfig;
	const templateType = story ? 'overlay' : 'sharepic';
	const [tab, setTab] = useState<EditorTab>(startTab);
	const [busy, setBusy] = useState<'download' | 'share' | null>(null);
	const [notice, setNotice] = useState<Notice | null>(null);
	const [scale, setScale] = useState(1);
	const [fullScale, setFullScale] = useState<number | null>(null);
	const area = useRef<HTMLDivElement>(null);
	const exportArea = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const observer = new ResizeObserver(([entry]) => {
			const box = entry.contentRect;
			setScale(Math.max(.2, Math.min(2, box.width / width, box.height / height)));
		});
		observer.observe(area.current!);
		return () => observer.disconnect();
	}, [width, height]);

	useEffect(() => {
		if (!notice) return;
		const timer = setTimeout(() => setNotice(null), notice.error ? 8000 : 4000);
		return () => clearTimeout(timer);
	}, [notice]);

	// Shared links carry either a server id or, without a server, the whole template
	useEffect(() => {
		let active = true;
		async function loadFromUrl() {
			const params = new URLSearchParams(window.location.search);
			const id = params.get('id');
			if (!id && !params.has('t')) return;
			const shared = id ? await loadTemplateFromSupabase(id).catch(() => null) : null;
			if (!active) return;
			const template = shared ? { ...shared, id: id! } : decodeTemplateFromUrl();
			if (template?.templateType !== templateType) {
				setNotice({ text: 'Die geteilte Vorlage konnte nicht geladen werden.', error: true });
				return;
			}
			try {
				saveCustomTemplateToStorage(template);
				setCustomTemplates(loadCustomTemplatesFromStorage());
			} catch {
				setNotice({ text: 'Vorlage geladen, aber der Browserspeicher ist voll.', error: true });
			}
			dispatch({ type: 'LOAD_TEMPLATE', payload: templateToState(template) });
			setTab('content');
			window.history.replaceState(window.history.state, '', window.location.pathname);
		}
		loadFromUrl();
		return () => { active = false; };
	}, [dispatch, setCustomTemplates, templateType]);

	const download = async () => {
		setBusy('download');
		try {
			await document.fonts.ready;
			// Rendered from an unscaled copy, so selection handles never end up in the image
			const blob = await domToBlob(exportArea.current!.firstElementChild as HTMLElement, {
				width: width * EXPORT_SCALE,
				height: height * EXPORT_SCALE,
				style: {
					transform: `scale(${EXPORT_SCALE})`,
					transformOrigin: 'top left',
					width: `${width}px`,
					height: `${height}px`,
				},
			});
			const url = URL.createObjectURL(blob);
			const link = document.createElement('a');
			link.download = `gj-${story ? 'story-overlay' : 'sharepic'}-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.png`;
			link.href = url;
			document.body.appendChild(link);
			link.click();
			link.remove();
			setTimeout(() => URL.revokeObjectURL(url), 60_000);
			setNotice({ text: `Heruntergeladen in ${width * EXPORT_SCALE} × ${height * EXPORT_SCALE} px` });
		} catch {
			setNotice({ text: 'Das Bild konnte nicht erstellt werden. Versuch es noch einmal.', error: true });
		} finally {
			setBusy(null);
		}
	};

	const share = async () => {
		setBusy('share');
		try {
			await copyTemplateLink(stateToTemplate(state, width, height, templateType));
			setNotice({ text: state.backgroundImageUploaded ? 'Link kopiert. Dein Hintergrundbild ist nicht enthalten.' : 'Link kopiert' });
		} catch (error) {
			setNotice({ text: error instanceof Error && error.message.startsWith('Ohne Server') ? error.message : 'Der Link konnte nicht kopiert werden.', error: true });
		} finally {
			setBusy(null);
		}
	};

	const editSelected = () => {
		flushSync(() => setTab('content'));
		document.querySelector<HTMLElement>('.element-editor--selected :is(textarea, input)')?.focus();
	};

	const isOnElement = (event: React.SyntheticEvent) => !!(event.target as Element).closest('.template-element');

	return (
		<div className="editor">
			<div className="editor__stage">
				<div className="editor__bar">
					<h1>{story ? 'Story-Overlay' : 'Sharepic'}</h1>
					<div className="editor__tools" role="group" aria-label="Ansicht und Verlauf">
						<button type="button" className="tool-button" onClick={undo} disabled={!canUndo} aria-label="Rückgängig" title="Rückgängig (Strg/⌘ + Z)"><Icon name="undo" /></button>
						<button type="button" className="tool-button" onClick={redo} disabled={!canRedo} aria-label="Wiederholen" title="Wiederholen (Strg/⌘ + Umschalt + Z)"><Icon name="redo" /></button>
						<button
							type="button" className="tool-button" aria-label="Vollbild" title="Vollbild"
							onClick={() => setFullScale(Math.min(window.innerWidth * .92 / width, window.innerHeight * .92 / height))}
						><Icon name="full" /></button>
					</div>
					<button type="button" className="pill editor__share" onClick={share} disabled={busy !== null} aria-label="Link kopieren">
						<Icon name="share" size={18} /><span>{busy === 'share' ? 'Kopiert …' : 'Link kopieren'}</span>
					</button>
					<Button onClick={download} disabled={busy !== null}>
						<Icon name="download" size={18} />{busy === 'download' ? 'Wird erstellt …' : 'Herunterladen'}
					</Button>
				</div>

				<div
					className="editor__area"
					onPointerDown={event => { if (event.target === event.currentTarget) dispatch({ type: 'SELECT_ELEMENT', payload: null }); }}
					onClick={event => { if (isOnElement(event)) setTab('content'); }}
					onDoubleClick={event => { if (isOnElement(event)) editSelected(); }}
				>
					<div className="editor__measure" ref={area} />
					{/* zoom instead of transform: the hit area shrinks with the canvas, which iOS Safari needs */}
					<div className={`editor__canvas${transparentBackground ? ' checkerboard' : ''}`} style={{ zoom: scale, '--scale': scale } as React.CSSProperties}>
						<ErrorBoundary><TemplateRenderer /></ErrorBoundary>
					</div>
				</div>
				<SelectionBar onEdit={editSelected} />
				<div className="editor__notice" role="status">
					{notice && <p className={notice.error ? 'is-error' : ''}>{!notice.error && <Icon name="check" size={18} />}{notice.text}</p>}
				</div>
			</div>

			<TemplateEditor tab={tab} onTabChange={setTab} />

			<div className="editor__export" ref={exportArea} aria-hidden="true">
				<Artwork state={state} canvasConfig={canvasConfig} />
			</div>

			{fullScale !== null && (
				<dialog className="editor__full" aria-label="Vollbild" ref={node => { if (node && !node.open) node.showModal(); }} onClose={() => setFullScale(null)} onClick={event => event.currentTarget.close()}>
					<div className={transparentBackground ? 'checkerboard' : ''} style={{ zoom: fullScale }}>
						<Artwork state={state} canvasConfig={canvasConfig} />
					</div>
					<button type="button" className="icon-button" aria-label="Vollbild schließen"><Icon name="close" /></button>
				</dialog>
			)}
		</div>
	);
}
