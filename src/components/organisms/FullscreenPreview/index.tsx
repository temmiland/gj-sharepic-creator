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
import { Icon } from '@/components/atoms/Icon';
import { ToolButton } from '@/components/atoms/ToolButton';
import { ZoomControl } from '@/components/molecules/ZoomControl';
import { Artwork } from '@/components/organisms/Artwork';
import { EditableArtwork } from '@/components/organisms/EditableArtwork';
import { useFitScale } from '@/hooks/useFitScale';
import { useSharePic } from '@/hooks/useSharePic';
import './FullscreenPreview.scss';

export function FullscreenPreview({ onClose }: { onClose: () => void }) {
	const { state, dispatch, canvasConfig, canUndo, canRedo, undo, redo } = useSharePic();
	const { width, height, transparentBackground } = canvasConfig;
	const dialog = useRef<HTMLDialogElement>(null);
	const [editing, setEditing] = useState(false);
	const [zoom, setZoom] = useState(1);
	const { area, scale: fit } = useFitScale(width, height);
	const scale = fit * zoom;

	useEffect(() => {
		if (!dialog.current!.open) dialog.current!.showModal();
	}, []);

	return (
		<dialog className="fullscreen-preview" aria-label="Vollbild" ref={dialog} onClose={onClose}>
			<div
				className="fullscreen-preview__area" ref={area}
				onPointerDown={event => {
					if (editing && event.target === event.currentTarget) dispatch({ type: 'SELECT_ELEMENT', payload: null });
				}}
				onClick={event => {
					// Not while editing: dragging an element past the edge also ends in a click here
					if (!editing && event.target === event.currentTarget) dialog.current!.close();
				}}
			>
				<div className={transparentBackground ? 'checkerboard' : ''} style={{ zoom: scale, '--scale': scale } as React.CSSProperties}>
					{editing ? <EditableArtwork /> : <Artwork state={state} canvasConfig={canvasConfig} />}
				</div>
			</div>
			<div className="fullscreen-preview__controls">
				<button type="button" className="fullscreen-preview__mode" aria-pressed={editing} onClick={() => setEditing(!editing)}>
					<Icon name={editing ? 'eye' : 'edit'} size={17} /> {editing ? 'Vorschau' : 'Bearbeiten'}
				</button>
				{editing && (
					<>
						<ToolButton icon="undo" label="Rückgängig" onClick={undo} disabled={!canUndo} />
						<ToolButton icon="redo" label="Wiederholen" onClick={redo} disabled={!canRedo} />
					</>
				)}
				<ZoomControl zoom={zoom} onChange={setZoom} />
				<ToolButton icon="close" label="Vollbild schließen" onClick={() => dialog.current!.close()} />
			</div>
		</dialog>
	);
}
