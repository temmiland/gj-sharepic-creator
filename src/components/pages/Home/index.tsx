/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { Link } from 'react-router';
import { Icon } from '@/components/atoms/Icon';
import { PosterCollage } from '@/components/organisms/PosterCollage';
import { TemplateGallery } from '@/components/organisms/TemplateGallery';
import './Home.scss';

export function Home() {
	return (
		<>
			<section className="hero site-width">
				<div className="hero__content">
					<h1>Deine Message.<br /><span className="marker">Dein Sharepic.</span></h1>
					<p>Gestalte Sharepics und Story-Overlays im Design der Grünen Jugend Sachsen. Kostenlos und direkt im Browser.</p>
					<div className="hero__actions">
						<Link className="pill pill--dark" to="/sharepics"><Icon name="image" size={22} />Sharepic erstellen</Link>
						<Link className="pill" to="/story-overlays"><Icon name="story" size={22} /><span>Story-Overlay<span> erstellen</span></span></Link>
					</div>
				</div>
				<PosterCollage />
			</section>
			<TemplateGallery />
		</>
	);
}
