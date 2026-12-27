/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useRef, useEffect } from 'react';
import { useSharePic, type SharePicState } from '@/context/SharePicContext';
import type { CanvasConfig } from '@/constants/canvas';
import { SharePicCanvas } from '@/components/organisms/SharePicCanvas';
import { SharePicHeading } from '@/components/molecules/SharePicHeading';
import { SharePicText } from '@/components/molecules/SharePicText';
import { SharePicLogo } from '@/components/atoms/SharePicLogo';
import { SharePicArrow } from '@/components/atoms/SharePicArrow';
import { pictograms } from '@/constants/pictograms';
import { getElementSize } from '@/utils/element-size';
import type { TemplateElement, PictogramElement, ImageElement } from '@/types/template';
import './TemplateRenderer.scss';

export function TemplateRenderer() {
	const { state, dispatch, canvasConfig } = useSharePic();

	useEffect(() => {
		const handler = (e: KeyboardEvent) => {
			if (!state.selectedElementId) return;
			const tag = (e.target as HTMLElement).tagName;
			if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
			if (e.key === 'Escape') dispatch({ type: 'SELECT_ELEMENT', payload: null });
			if (e.key !== 'Delete' && e.key !== 'Backspace') return;
			e.preventDefault();
			dispatch({ type: 'REMOVE_ELEMENT', payload: state.selectedElementId });
		};
		document.addEventListener('keydown', handler);
		return () => document.removeEventListener('keydown', handler);
	}, [state.selectedElementId, dispatch]);

	return (
		<div onPointerDown={event => {
			if (!(event.target as Element).closest('.template-element')) dispatch({ type: 'SELECT_ELEMENT', payload: null });
		}}>
			<Artwork state={state} canvasConfig={canvasConfig} dispatch={dispatch} />
		</div>
	);
}

export function Artwork({ state, canvasConfig, dispatch, lazy }: {
	state: SharePicState;
	canvasConfig: CanvasConfig;
	dispatch?: ReturnType<typeof useSharePic>['dispatch'];
	lazy?: boolean;
}) {
	return (
		<SharePicCanvas
			{...state}
			lazy={lazy}
			canvasConfig={canvasConfig}
			handleColorSet={dispatch && (colorSet => dispatch({ type: 'SET_COLOR_SET', payload: colorSet }))}
		>
			{state.elements.map(element => {
				if (!element.visible) return null;
				const content = <ElementRenderer element={element} state={state} />;
				if (!dispatch) return <div key={element.id} style={elementStyle(element)}>{content}</div>;
				const isSelected = state.selectedElementId === element.id;
				return (
					<DraggableElement key={element.id} element={element} selected={isSelected}>
						{content}
					</DraggableElement>
				);
			})}
		</SharePicCanvas>
	);
}

function ResizeHandle({ onPointerDown }: { onPointerDown: (e: React.PointerEvent) => void }) {
	return (
		<div
			className="resize-handle"
			onPointerDown={onPointerDown}
		>
			<svg width="10" height="10" viewBox="0 0 10 10" fill="none">
				<path d="M2 9L9 2" stroke="#555" strokeWidth="1.2" strokeLinecap="round"/>
				<path d="M5 9L9 5" stroke="#555" strokeWidth="1.2" strokeLinecap="round"/>
				<path d="M8 9L9 8" stroke="#555" strokeWidth="1.2" strokeLinecap="round"/>
			</svg>
		</div>
	);
}

function RotateHandle({ onPointerDown }: { onPointerDown: (e: React.PointerEvent) => void }) {
	return (
		<div
			className="rotate-handle"
			onPointerDown={onPointerDown}
			title="Drehen"
		>
			<svg width="11" height="11" viewBox="0 0 24 24" fill="none">
				<path d="M21 2v6h-6" stroke="#555" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
				<path d="M21 13a9 9 0 1 1-3-7.7L21 8" stroke="#555" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
			</svg>
		</div>
	);
}

function getContrastOutlineColor(bg: string): string {
	if (bg.startsWith('linear-gradient')) return 'rgba(255,255,255,0.9)';
	const hex = bg.replace('#', '');
	const r = parseInt(hex.substring(0, 2), 16);
	const g = parseInt(hex.substring(2, 4), 16);
	const b = parseInt(hex.substring(4, 6), 16);
	const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
	return luminance > 0.6 ? 'rgba(0,0,0,0.7)' : 'rgba(255,255,255,0.9)';
}

function getCanvasScale(canvasWidth: number): number {
	const canvas = document.getElementById('sharepic-download');
	if (!canvas) return 1;
	const rect = canvas.getBoundingClientRect();
	return rect.width / canvasWidth;
}

function DraggableElement({ element, children, selected }: { element: TemplateElement; children: React.ReactNode; selected: boolean }) {
	const { state, dispatch, canvasConfig } = useSharePic();
	const wrapperRef = useRef<HTMLDivElement>(null);

	const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
		e.preventDefault();
		dispatch({ type: 'SELECT_ELEMENT', payload: element.id });

		const scale = getCanvasScale(canvasConfig.width);
		const startX = e.clientX;
		const startY = e.clientY;
		const startPosX = element.x;
		const startPosY = element.y;

		const onMove = (ev: PointerEvent) => {
			const dx = (ev.clientX - startX) / scale;
			const dy = (ev.clientY - startY) / scale;
			const { w, h } = getElementSize(element);
			// Pictures may be cropped by the edge, everything else stays inside
			const overhangX = element.type === 'image' ? w - 24 : 0;
			const overhangY = element.type === 'image' ? h - 24 : 0;
			const x = Math.round(Math.max(-overhangX, Math.min(canvasConfig.width - w + overhangX, startPosX + dx)));
			const y = Math.round(Math.max(-overhangY, Math.min(canvasConfig.height - h + overhangY, startPosY + dy)));
			dispatch({
				type: 'UPDATE_ELEMENT',
				payload: { id: element.id, changes: { x, y } },
			});
		};

		const onUp = () => {
			window.removeEventListener('pointermove', onMove);
			window.removeEventListener('pointerup', onUp);
		};

		window.addEventListener('pointermove', onMove);
		window.addEventListener('pointerup', onUp);
	};

	const handleResizeDown = (e: React.PointerEvent) => {
		if (element.type !== 'pictogram' && element.type !== 'image') return;
		e.preventDefault();
		e.stopPropagation();

		const scale = getCanvasScale(canvasConfig.width);
		const startX = e.clientX;
		const startY = e.clientY;

		if (element.type === 'pictogram') {
			const startSize = (element as PictogramElement).size;
			const onMove = (ev: PointerEvent) => {
				const dx = (ev.clientX - startX) / scale;
				const dy = (ev.clientY - startY) / scale;
				const delta = Math.abs(dx) >= Math.abs(dy) ? dx : dy;
				dispatch({
					type: 'UPDATE_ELEMENT',
					payload: { id: element.id, changes: { size: Math.max(2, startSize + delta / 10) } },
				});
			};
			const onUp = () => {
				window.removeEventListener('pointermove', onMove);
				window.removeEventListener('pointerup', onUp);
			};
			window.addEventListener('pointermove', onMove);
			window.addEventListener('pointerup', onUp);
		} else {
			const img = element as ImageElement;
			const startW = img.width;
			const startH = img.height;
			const ratio = startH / startW;
			const onMove = (ev: PointerEvent) => {
				const dx = (ev.clientX - startX) / scale;
				const newW = Math.max(20, startW + dx);
				dispatch({
					type: 'UPDATE_ELEMENT',
					payload: { id: element.id, changes: { width: Math.round(newW), height: Math.round(newW * ratio) } },
				});
			};
			const onUp = () => {
				window.removeEventListener('pointermove', onMove);
				window.removeEventListener('pointerup', onUp);
			};
			window.addEventListener('pointermove', onMove);
			window.addEventListener('pointerup', onUp);
		}
	};

	const handleRotateDown = (e: React.PointerEvent) => {
		if (element.type !== 'image') return;
		e.preventDefault();
		e.stopPropagation();

		const img = element as ImageElement;
		const startRotation = img.rotation ?? 0;
		const rect = wrapperRef.current!.getBoundingClientRect();
		const centerX = rect.left + rect.width / 2;
		const centerY = rect.top + rect.height / 2;
		const startAngle = Math.atan2(e.clientY - centerY, e.clientX - centerX) * (180 / Math.PI);

		const onMove = (ev: PointerEvent) => {
			const angle = Math.atan2(ev.clientY - centerY, ev.clientX - centerX) * (180 / Math.PI);
			const rotation = Math.round(startRotation + angle - startAngle);
			dispatch({ type: 'UPDATE_ELEMENT', payload: { id: element.id, changes: { rotation } } });
		};
		const onUp = () => {
			window.removeEventListener('pointermove', onMove);
			window.removeEventListener('pointerup', onUp);
		};
		window.addEventListener('pointermove', onMove);
		window.addEventListener('pointerup', onUp);
	};

	const showResize = selected && (element.type === 'pictogram' || element.type === 'image');
	const showRotate = selected && element.type === 'image';

	return (
		<div
			ref={wrapperRef}
			className={`template-element ${selected ? 'template-element--selected' : ''}`}
			style={{
				...elementStyle(element),
				cursor: 'grab',
				touchAction: 'none',
				userSelect: 'none',
				...(selected ? { outline: `2px dashed ${getContrastOutlineColor(state.colorSet.backgroundColor)}` } : {}),
			}}
			onPointerDown={handlePointerDown}
		>
			{children}
			{showResize && <ResizeHandle onPointerDown={handleResizeDown} />}
			{showRotate && <RotateHandle onPointerDown={handleRotateDown} />}
		</div>
	);
}

function getZIndex(type: TemplateElement['type']): number {
	switch (type) {
		case 'logo': return 20;
		case 'arrow': return 20;
		case 'heading': return 15;
		case 'text': return 15;
		case 'pictogram': return 10;
		case 'image': return 8;
		default: return 10;
	}
}

function elementStyle(element: TemplateElement): React.CSSProperties {
	return {
		position: 'absolute',
		left: element.x,
		top: element.y,
		width: 'fit-content',
		zIndex: getZIndex(element.type),
		...(element.type === 'logo' && { transform: 'rotate(-13deg)', transformOrigin: 'top left' }),
		...(element.type === 'image' && element.rotation && { transform: `rotate(${element.rotation}deg)` }),
	};
}

function ElementRenderer({ element, state }: { element: TemplateElement; state: SharePicState }) {
	const { colorSet, highlightColor } = state;
	switch (element.type) {
		case 'heading':
			return (
				<div style={{ width: element.width, pointerEvents: 'none' }}>
					<SharePicHeading multiLineText={element.content} colorSet={colorSet} highlightColor={highlightColor} fontSize={element.fontSize} plain={element.plain} lineGap={element.lineGap} />
				</div>
			);
		case 'text':
			return (
				<div style={{ width: element.width, pointerEvents: 'none' }}>
					<SharePicText multiLineText={element.content} colorSet={colorSet} highlightColor={highlightColor} fontSize={element.fontSize} lineHeight={element.lineHeight} paragraphGap={element.paragraphGap} />
				</div>
			);
		case 'logo':
			return <SharePicLogo localGroup={element.localGroup} visible color={colorSet.accentColor} />;
		case 'arrow':
			return <SharePicArrow visible color={colorSet.accentColor} size={element.size} />;
		case 'image':
			return <img src={element.src} alt="" draggable={false} style={{ width: element.width, height: element.height, display: 'block', pointerEvents: 'none', opacity: element.opacity }} />;
		case 'pictogram': {
			const pictogram = pictograms.find(item => item.name === element.pictogramName);
			if (!pictogram) return null;
			return (
				<img src={pictogram.path} alt={pictogram.name} draggable={false} style={{
					width: `${element.size}rem`, height: `${element.size}rem`, display: 'block', pointerEvents: 'none',
					filter: colorSet.name === 'Black' ? 'invert()' : '',
				}} />
			);
		}
	}
}
