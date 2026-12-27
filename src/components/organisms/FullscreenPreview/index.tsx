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
import { EditableArtwork } from '@/components/organisms/EditableArtwork';
import { useFitScale } from '@/hooks/useFitScale';
import { Icon } from '@/components/atoms/Icon';
import { Artwork } from '@/components/organisms/Artwork';
import { useSharePic } from '@/hooks/useSharePic';
import './FullscreenPreview.scss';

export function FullscreenPreview({ onClose }: { onClose: () => void }) {
	const { state, canvasConfig } = useSharePic();
	const { width, height, transparentBackground } = canvasConfig;
	const dialog = useRef<HTMLDialogElement>(null);
	const [editing, setEditing] = useState(false);
	const [zoom, setZoom] = useState(1);
	const { area, scale } = useFitScale(width, height);

	useEffect(() => {
		if (!dialog.current!.open) dialog.current!.showModal();
	}, []);

	return (
		<dialog className="fullscreen-preview" aria-label="Vollbild" ref={dialog} onClose={onClose}>
			<div className="fullscreen-preview__area" ref={area} onClick={event => {
				if (event.target === event.currentTarget) dialog.current?.close();
			}}>
				<div className={transparentBackground ? 'checkerboard' : ''} style={{ zoom: scale * zoom, '--scale': scale * zoom } as React.CSSProperties}>
					{editing ? <EditableArtwork /> : <Artwork state={state} canvasConfig={canvasConfig} />}
				</div>
			</div>
			<div className="fullscreen-preview__controls">
				<button type="button" aria-pressed={editing} onClick={() => setEditing(!editing)}><Icon name="edit" size={17} /> {editing ? 'Vorschau' : 'Bearbeiten'}</button>
				<button type="button" aria-label="Verkleinern" disabled={zoom <= .5} onClick={() => setZoom(zoom - .25)}>−</button>
				<button type="button" aria-label="Einpassen" title="Einpassen" onClick={() => setZoom(1)}>{zoom * 100} %</button>
				<button type="button" aria-label="Vergrößern" disabled={zoom >= 3} onClick={() => setZoom(zoom + .25)}>+</button>
				<button type="button" aria-label="Vollbild schließen" onClick={() => dialog.current?.close()}><Icon name="close" /></button>
			</div>
		</dialog>
	);
}
