/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { Smiley } from '@/components/atoms/Smiley';
import { TemplatePreview } from '@/components/organisms/TemplatePreview';
import { heroTemplates } from '@/constants/templates';
import './PosterCollage.scss';

export function PosterCollage() {
	return (
		<div className="collage" aria-hidden="true">
			<svg className="collage__rays" viewBox="0 0 74 75" fill="currentColor">
				<path d="M52 55Q16 32 16 26C17 18 24 21 29 26L56 52Q57 56 52 55ZM66 41C60 28 51 9 56 5S64 7 65 15L70 40Q70 45 66 41ZM38 68C26 67 5 66 4 60S10 54 16 56L39 64Q44 68 38 68Z" />
			</svg>
			{heroTemplates.map((template, index) => (
				<div key={template.id} className="poster">
					<TemplatePreview template={template} />
					{index === 0 && <div className="tape" />}
					{index === 1 && (
						<svg className="clip" viewBox="0 0 44 110" fill="none" stroke="#9f88ff" strokeWidth="6" strokeLinecap="round">
							<path d="M31 34V82a9 9 0 0 1-18 0V22a14 14 0 0 1 28 0V86a19 19 0 0 1-38 0V36" />
						</svg>
					)}
				</div>
			))}
			<Smiley className="smiley" />
			<svg className="collage__loop" viewBox="0 0 160 90" fill="none" stroke="currentColor" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
				<path d="M4 29C15 56 64 76 81 53S56 23 53 47C49 84 116 96 151 21M121 34Q139 26 152 14L155 47" />
			</svg>
		</div>
	);
}
