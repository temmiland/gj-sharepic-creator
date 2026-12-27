/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { Smiley } from '@/components/atoms/Smiley';
import { FormatFilter } from '@/components/molecules/FormatFilter';
import { TemplateLink } from '@/components/molecules/TemplateLink';
import { sharepicTemplates, storyTemplates } from '@/constants/gallery';
import { loadCustomTemplatesFromStorage } from '@/utils/template-io';
import type { SharePicTemplate } from '@/types/template';
import './Templates.scss';

export function Templates() {
	const [params, setParams] = useSearchParams();
	const story = params.get('format') === 'story';
	const custom = useMemo(loadCustomTemplatesFromStorage, []).filter(template => template.templateType === (story ? 'overlay' : 'sharepic'));

	return (
		<div className="hdg-templates">
			<div className="hdg-templates__head">
				<h1>Such dir <span className="marker">was aus!</span></h1>
				<p>Jede Vorlage hat ihren eigenen Aufbau. Text, Farben und Fotos passt du danach im Editor an.</p>
				<div className="hdg-templates__art" aria-hidden="true">
					<img className="deco" src="/stickers/zacken-lavendel.svg" alt="" />
					<img className="deco" src="/stickers/megafon-pink.svg" alt="" />
					<Smiley className="deco" />
				</div>
			</div>
			<FormatFilter story={story} onChange={value => setParams(value ? { format: 'story' } : {}, { replace: true, preventScrollReset: true })} />
			{custom.length > 0 && (
				<>
					<h2>Deine Vorlagen</h2>
					<TemplateGrid templates={custom} />
					<h2>Alle Vorlagen</h2>
				</>
			)}
			<TemplateGrid templates={story ? storyTemplates : sharepicTemplates} />
		</div>
	);
}

function TemplateGrid({ templates }: { templates: SharePicTemplate[] }) {
	return (
		<ul>
			{templates.map(template => <li key={template.id}><TemplateLink template={template} /></li>)}
		</ul>
	);
}
