import { memo, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { templateToState } from '@/utils/template-io';
import { Artwork } from '@/components/organisms/TemplateRenderer';
import type { SharePicTemplate } from '@/types/template';
import './TemplatePreview.scss';

export const TemplatePreview = memo(function TemplatePreview({ template }: { template: SharePicTemplate }) {
	const frame = useRef<HTMLDivElement>(null);
	const [scale, setScale] = useState(0);
	const state = useMemo(() => templateToState(template), [template]);
	const { width, height } = template.canvas;
	const transparentBackground = template.templateType === 'overlay';

	useLayoutEffect(() => {
		const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / width));
		// The observer only reports after the first paint, which would show an empty sheet
		setScale(frame.current!.clientWidth / width);
		observer.observe(frame.current!);
		return () => observer.disconnect();
	}, [width]);

	return (
		<div ref={frame} className={`template-preview${transparentBackground ? ' checkerboard' : ''}`} aria-hidden="true" style={{ aspectRatio: `${width} / ${height}` }}>
			<div style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}>
				{/* Text highlights measure themselves on mount, which fails at scale 0 */}
				{scale > 0 && <Artwork lazy state={state} canvasConfig={{ width, height, transparentBackground }} />}
			</div>
		</div>
	);
});
