/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { SharePicArrow } from '@/components/atoms/SharePicArrow';
import { SharePicLogo } from '@/components/atoms/SharePicLogo';
import { SharePicCanvas } from '@/components/molecules/SharePicCanvas';
import { SharePicHeading } from '@/components/molecules/SharePicHeading';
import { SharePicText } from '@/components/molecules/SharePicText';
import type { CanvasConfig } from '@/constants/canvas';
import { BLACK } from '@/constants/colors';
import { pictograms } from '@/constants/pictograms';
import type { SharePicState } from '@/types/sharepic-state';
import type { TemplateElement } from '@/types/template';
import { getElementStyle } from '@/utils/element-style';
import './Artwork.scss';

type ArtworkProps = {
	state: SharePicState;
	canvasConfig: CanvasConfig;
	lazy?: boolean;
	/** Replaces the plain wrapper around each element. It has to position the element itself. */
	renderElement?: (element: TemplateElement, content: React.ReactNode) => React.ReactNode;
};

/** The finished design, used for the export, previews and, with its own wrapper, for editing. */
export function Artwork({ state, canvasConfig, lazy, renderElement = renderStatic }: ArtworkProps) {
	return (
		<SharePicCanvas state={state} canvasConfig={canvasConfig} lazy={lazy}>
			{state.elements.filter(element => element.visible).map(element => renderElement(element, <ElementContent element={element} state={state} />))}
		</SharePicCanvas>
	);
}

const renderStatic: NonNullable<ArtworkProps['renderElement']> = (element, content) => <div key={element.id} style={getElementStyle(element)}>{content}</div>;

function ElementContent({ element, state: { colorSet, highlightColor } }: { element: TemplateElement; state: SharePicState }) {
	switch (element.type) {
		case 'heading':
			return <div className="artwork-text" style={{ width: element.width }}><SharePicHeading element={element} colorSet={colorSet} highlightColor={highlightColor} /></div>;
		case 'text':
			return <div className="artwork-text" style={{ width: element.width }}><SharePicText element={element} colorSet={colorSet} highlightColor={highlightColor} /></div>;
		case 'logo':
			return <SharePicLogo localGroup={element.localGroup} color={colorSet.accentColor} />;
		case 'arrow':
			return <SharePicArrow color={colorSet.accentColor} size={element.size} />;
		case 'image':
			return <img className="artwork-image" src={element.src} alt="" draggable={false} style={{ width: element.width, height: element.height, opacity: element.opacity }} />;
		case 'pictogram': {
			const pictogram = pictograms.find(({ name }) => name === element.pictogramName);
			const size = `${element.size}rem`;
			return pictogram && (
				<img
					className="artwork-image" src={pictogram.path} alt={pictogram.name} draggable={false}
					style={{ width: size, height: size, filter: colorSet.backgroundColor === BLACK ? 'invert()' : undefined }}
				/>
			);
		}
	}
}
