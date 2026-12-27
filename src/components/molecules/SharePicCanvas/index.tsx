/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { CanvasConfig } from '@/constants/canvas';
import type { SharePicState } from '@/types/sharepic-state';
import './SharePicCanvas.scss';

type SharePicCanvasProps = {
	canvasConfig: CanvasConfig;
	state: SharePicState;
	/** Loads the photo only when it comes into view */
	lazy?: boolean;
	children: React.ReactNode;
};

// The image overhangs, so blurring it (up to 20 px) leaves no soft edges
const OVERHANG = 80;

/** The sheet with its background colour or photo. */
export function SharePicCanvas({ canvasConfig: { width, height, transparentBackground }, state, lazy, children }: SharePicCanvasProps) {
	const { backgroundImage, backgroundPosition, backgroundBlur, backgroundBrightness, colorSet } = state;

	// Filters on large, zoomed images render unreliably, so they are only used where needed.
	// Darkening with a black layer gives the same result as brightness() below 100 %.
	const filter = [
		backgroundBlur > 0 && `blur(${backgroundBlur}px)`,
		backgroundBrightness > 100 && `brightness(${backgroundBrightness}%)`,
	].filter(Boolean).join(' ');

	return (
		<div className="sharepic-canvas" style={{ width, height, background: transparentBackground ? 'transparent' : colorSet.backgroundColor }}>
			{backgroundImage && (
				<div className="sharepic-canvas__background">
					<img
						alt=""
						loading={lazy ? 'lazy' : undefined}
						src={backgroundImage}
						style={{
							top: -OVERHANG,
							left: -OVERHANG,
							width: width + OVERHANG * 2,
							height: height + OVERHANG * 2,
							objectPosition: backgroundPosition.value,
							filter: filter || undefined,
						}}
					/>
					{backgroundBrightness < 100 && <div style={{ opacity: 1 - backgroundBrightness / 100 }} />}
				</div>
			)}
			{children}
		</div>
	);
}
