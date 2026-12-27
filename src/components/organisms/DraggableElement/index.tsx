/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useRef } from 'react';
import { useSharePic } from '@/hooks/useSharePic';
import type { TemplateElement } from '@/types/template';
import { getOutlineColor } from '@/utils/colors';
import { getElementSize } from '@/utils/element-size';
import { getElementStyle } from '@/utils/element-style';
import { trackPointer } from '@/utils/track-pointer';
import { snapAxis } from '@/utils/snap';
import './DraggableElement.scss';

/** Part of a picture that always stays visible at the edge, in px */
const MIN_VISIBLE = 24;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function DraggableElement({ element, children }: { element: TemplateElement; children: React.ReactNode }) {
	const { state, dispatch, canvasConfig } = useSharePic();
	const wrapper = useRef<HTMLDivElement>(null);
	const selected = state.selectedElementId === element.id;

	const update = (changes: Partial<TemplateElement>) => dispatch({ type: 'UPDATE_ELEMENT', payload: { id: element.id, changes } });

	/** Reports the distance to the start in canvas pixels. */
	const trackDistance = (start: React.PointerEvent, onMove: (x: number, y: number) => void) => {
		const { clientX, clientY } = start;
		const scale = wrapper.current!.closest('.sharepic-canvas')!.getBoundingClientRect().width / canvasConfig.width;
		trackPointer(start, event => onMove((event.clientX - clientX) / scale, (event.clientY - clientY) / scale));
	};

	const startMove = (event: React.PointerEvent) => {
		// A right click opens the context menu, which swallows the release
		if (event.button > 0 || element.locked) return;
		event.preventDefault();
		dispatch({ type: 'SELECT_ELEMENT', payload: element.id });
		const canvas = wrapper.current!.closest<HTMLElement>('.sharepic-canvas')!;
		const scale = canvas.getBoundingClientRect().width / canvasConfig.width || 1;
		const estimated = getElementSize(element);
		const w = wrapper.current!.offsetWidth || estimated.w;
		const h = wrapper.current!.offsetHeight || estimated.h;
		// Pictures may be cropped by the edge, everything else stays inside
		const overhangX = element.type === 'image' ? Math.max(0, w - MIN_VISIBLE) : 0;
		const overhangY = element.type === 'image' ? Math.max(0, h - MIN_VISIBLE) : 0;
		const guide = (axis: string, value: number | null) => {
			canvas.style.setProperty(`--guide-${axis}`, value === null ? null : `${value}px`);
		};
		trackPointer(event, move => {
			const tolerance = move.altKey ? -1 : 5 / scale;
			const horizontal = snapAxis(element.x + (move.clientX - event.clientX) / scale, w, canvasConfig.width, tolerance);
			const vertical = snapAxis(element.y + (move.clientY - event.clientY) / scale, h, canvasConfig.height, tolerance);
			guide('x', horizontal.guide);
			guide('y', vertical.guide);
			update({
				x: Math.round(clamp(horizontal.position, -overhangX, canvasConfig.width - w + overhangX)),
				y: Math.round(clamp(vertical.position, -overhangY, canvasConfig.height - h + overhangY)),
			});
		}, () => { guide('x', null); guide('y', null); });
	};

	const startResize = (event: React.PointerEvent) => {
		event.preventDefault();
		event.stopPropagation();
		if (element.type === 'pictogram') {
			trackDistance(event, (x, y) => update({ size: Math.max(2, element.size + (Math.abs(x) >= Math.abs(y) ? x : y) / 10) }));
		} else if (element.type === 'image') {
			const ratio = element.height / element.width;
			trackDistance(event, x => {
				const width = Math.max(20, element.width + x);
				update({ width: Math.round(width), height: Math.round(width * ratio) });
			});
		}
	};

	const startRotate = (event: React.PointerEvent) => {
		if (element.type !== 'image') return;
		event.preventDefault();
		event.stopPropagation();
		const { left, top, width, height } = wrapper.current!.getBoundingClientRect();
		const getAngle = ({ clientX, clientY }: { clientX: number; clientY: number }) => (
			Math.atan2(clientY - top - height / 2, clientX - left - width / 2) * 180 / Math.PI
		);
		const offset = (element.rotation ?? 0) - getAngle(event);
		trackPointer(event, move => update({ rotation: Math.round(offset + getAngle(move)) }));
	};

	return (
		<div
			ref={wrapper}
			className={`template-element${selected ? ' template-element--selected' : ''}`}
			style={{ ...getElementStyle(element), pointerEvents: element.locked ? 'none' : undefined, outlineColor: getOutlineColor(state.colorSet.backgroundColor) }}
			onPointerDown={startMove}
		>
			{children}
			{selected && !element.locked && (element.type === 'pictogram' || element.type === 'image') && (
				<div className="element-handle element-handle--resize" onPointerDown={startResize}>
					<svg viewBox="0 0 10 10" strokeWidth="1.2"><path d="M2 9 9 2M5 9l4-4M8 9l1-1" /></svg>
				</div>
			)}
			{selected && !element.locked && element.type === 'image' && (
				<div className="element-handle element-handle--rotate" title="Drehen" onPointerDown={startRotate}>
					<svg viewBox="0 0 24 24" strokeWidth="2"><path d="M21 2v6h-6M21 13a9 9 0 1 1-3-7.7L21 8" /></svg>
				</div>
			)}
		</div>
	);
}
