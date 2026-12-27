/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Artwork } from '@/components/organisms/Artwork';
import { getCanvasConfig } from '@/constants/canvas';
import type { SharePicTemplate } from '@/types/template';
import { templateToState } from '@/utils/template-state';
import './TemplatePreview.scss';

export const TemplatePreview = memo(function TemplatePreview({ template }: { template: SharePicTemplate }) {
	const frame = useRef<HTMLDivElement>(null);
	const [scale, setScale] = useState(0);
	const state = useMemo(() => templateToState(template), [template]);
	const { width, height } = template.canvas;
	const canvasConfig = { ...getCanvasConfig(template.templateType), width, height };

	useLayoutEffect(() => {
		const element = frame.current!;
		// The observer only reports after the first paint, which would show an empty sheet
		setScale(element.clientWidth / width);
		const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / width));
		observer.observe(element);
		return () => observer.disconnect();
	}, [width]);

	return (
		<div ref={frame} className={`template-preview${canvasConfig.transparentBackground ? ' checkerboard' : ''}`} aria-hidden="true" style={{ aspectRatio: `${width} / ${height}` }}>
			<div style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}>
				{/* Text highlights measure themselves on mount, which fails at scale 0 */}
				{scale > 0 && <Artwork lazy state={state} canvasConfig={canvasConfig} />}
			</div>
		</div>
	);
});
