/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useEffect, useRef } from 'react';
import { Icon } from '@/components/atoms/Icon';
import { Artwork } from '@/components/organisms/Artwork';
import { useSharePic } from '@/hooks/useSharePic';
import './FullscreenPreview.scss';

/** Share of the window the design may fill */
const MAX_SIZE = .92;

export function FullscreenPreview({ onClose }: { onClose: () => void }) {
	const { state, canvasConfig } = useSharePic();
	const { width, height, transparentBackground } = canvasConfig;
	const dialog = useRef<HTMLDialogElement>(null);
	const zoom = Math.min(window.innerWidth * MAX_SIZE / width, window.innerHeight * MAX_SIZE / height);

	useEffect(() => {
		if (!dialog.current!.open) dialog.current!.showModal();
	}, []);

	return (
		<dialog className="fullscreen-preview" aria-label="Vollbild" ref={dialog} onClose={onClose} onClick={event => event.currentTarget.close()}>
			<div className={transparentBackground ? 'checkerboard' : ''} style={{ zoom }}>
				<Artwork state={state} canvasConfig={canvasConfig} />
			</div>
			{/* Needs no handler, the dialog closes on every click */}
			<button type="button" className="icon-button" aria-label="Vollbild schließen"><Icon name="close" /></button>
		</dialog>
	);
}
