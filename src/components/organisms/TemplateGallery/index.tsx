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
import { Link } from 'react-router';
import { Icon } from '@/components/atoms/Icon';
import { FormatFilter } from '@/components/molecules/FormatFilter';
import { TemplateLink } from '@/components/organisms/TemplateLink';
import { getGallery } from '@/constants/templates';
import './TemplateGallery.scss';

/** Scrollable row of all templates */
export function TemplateGallery() {
	const [story, setStory] = useState(false);
	const templates = getGallery(story ? 'overlay' : 'sharepic');
	const track = useRef<HTMLDivElement>(null);
	const [edges, setEdges] = useState({ start: true, end: false });

	useEffect(() => {
		const row = track.current!;
		const update = () => setEdges({ start: row.scrollLeft < 2, end: row.scrollLeft + row.clientWidth >= row.scrollWidth - 2 });
		const observer = new ResizeObserver(update);
		observer.observe(row);
		row.addEventListener('scroll', update);
		return () => {
			observer.disconnect();
			row.removeEventListener('scroll', update);
		};
	}, [story]);

	const move = (direction: number) => {
		const row = track.current!;
		const step = row.children[1].getBoundingClientRect().left - row.children[0].getBoundingClientRect().left;
		row.scrollBy({ left: direction * step * Math.max(1, Math.floor(row.clientWidth / step)) });
	};

	return (
		<section className="gallery" aria-labelledby="gallery-title">
			<div className="site-width">
				<div className="gallery__header">
					<h2 id="gallery-title">Vorlagen entdecken</h2>
					<FormatFilter story={story} onChange={setStory} />
					<div className="gallery__arrows">
						<Link to={story ? '/vorlagen?format=story' : '/vorlagen'}>Alle ansehen</Link>
						<button type="button" className="icon-button" aria-label="Vorherige Vorlagen" disabled={edges.start} onClick={() => move(-1)}><Icon name="left" /></button>
						<button type="button" className="icon-button" aria-label="Weitere Vorlagen" disabled={edges.end} onClick={() => move(1)}><Icon name="right" /></button>
					</div>
				</div>
				<div className="gallery__track" ref={track} key={String(story)}>
					{templates.map(template => <TemplateLink key={template.id} template={template} />)}
				</div>
			</div>
		</section>
	);
}
