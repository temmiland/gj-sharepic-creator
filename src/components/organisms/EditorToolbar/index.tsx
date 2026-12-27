/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { Button } from '@/components/atoms/Button';
import { Icon } from '@/components/atoms/Icon';
import { ToolButton } from '@/components/atoms/ToolButton';
import { useSharePic } from '@/hooks/useSharePic';
import './EditorToolbar.scss';

type EditorToolbarProps = {
	/** The running action, both are disabled meanwhile */
	busy: 'download' | 'share' | null;
	onFullscreen: () => void;
	collapsed: boolean;
	onTogglePanel: () => void;
	onShare: () => void;
	onDownload: () => void;
};

export function EditorToolbar({ busy, onFullscreen, onShare, onDownload, collapsed, onTogglePanel }: EditorToolbarProps) {
	const { canvasConfig, canUndo, canRedo, undo, redo } = useSharePic();
	return (
		<div className="editor-toolbar">
			<h1>{canvasConfig.templateType === 'overlay' ? 'Story-Overlay' : 'Sharepic'}</h1>
			<div className="editor-toolbar__tools" role="group" aria-label="Ansicht und Verlauf">
				<ToolButton icon="undo" iconSize={20} label="Rückgängig" title="Rückgängig (Strg/⌘ + Z)" onClick={undo} disabled={!canUndo} />
				<ToolButton icon="redo" iconSize={20} label="Wiederholen" title="Wiederholen (Strg/⌘ + Umschalt + Z)" onClick={redo} disabled={!canRedo} />
				<ToolButton icon="full" iconSize={20} label="Vollbild" onClick={onFullscreen} />
				<ToolButton icon="panel" iconSize={20} label={collapsed ? 'Werkzeuge einblenden' : 'Werkzeuge ausblenden'} aria-expanded={!collapsed} onClick={onTogglePanel} />
			</div>
			<Button variant="outline" className="editor-toolbar__share" onClick={onShare} disabled={busy !== null} aria-label="Link kopieren">
				<Icon name="share" size={18} /><span>{busy === 'share' ? 'Kopiert …' : 'Link kopieren'}</span>
			</Button>
			<Button onClick={onDownload} aria-label={busy === 'download' ? 'Wird erstellt …' : 'Herunterladen'} disabled={busy !== null}>
				<Icon name="download" size={18} /><span>{busy === 'download' ? 'Wird erstellt …' : 'Herunterladen'}</span>
			</Button>
		</div>
	);
}
