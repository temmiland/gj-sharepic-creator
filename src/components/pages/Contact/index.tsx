/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { Icon } from '@/components/atoms/Icon';
import { Smiley } from '@/components/atoms/Smiley';
import './Contact.scss';

const notes = [
	{ icon: 'Appell', title: 'Etwas klemmt?', detail: 'Schau auf GitHub, ob der Fehler schon bekannt ist, oder melde ihn dort.', action: 'Fehler melden', href: 'https://github.com/temmiland/gj-sharepic-creator/labels/bug' },
	{ icon: 'Ackerpflanze', title: 'Du hast eine Idee?', detail: 'Wünsch dir eine Funktion oder stimm für die Wünsche von anderen.', action: 'Funktion wünschen', href: 'https://github.com/temmiland/gj-sharepic-creator/labels/enhancement' },
];

const profiles = [
	{
		title: 'Temmi',
		links: [
			{ icon: 'Handy', title: 'Instagram', detail: '@temmiland', href: 'https://instagram.com/temmiland' },
			{ icon: 'Computer', title: 'Website', detail: 'temmi.land', href: 'https://temmi.land' },
		],
	},
	{
		title: 'Grüne Jugend Sachsen',
		links: [
			{ icon: 'Handy', title: 'Instagram', detail: '@gruenejugend_sachsen', href: 'https://instagram.com/gruenejugend_sachsen' },
			{ icon: 'Computer', title: 'Website', detail: 'gj-sachsen.de', href: 'https://gj-sachsen.de' },
		],
	},
];

const external = { target: '_blank', rel: 'noopener noreferrer' };

export function Contact() {
	return (
		<div className="contact-page">
			<section className="contact-page__hero">
				<div>
					<h1>Schreib <span className="marker">mir!</span></h1>
					<p>Du hast Fragen, Anregungen oder Feedback zum Sharepic Creator? Ich freue mich über jede Nachricht.</p>
					<a className="pill pill--dark" href="mailto:welcome@temmi.land"><Icon name="mail" />welcome@temmi.land</a>
				</div>
				<div className="contact-page__art" aria-hidden="true">
					<img className="deco" src="/stickers/zacken-pink.svg" alt="" />
					<div className="contact-page__card"><img src="/pictograms/Sprechblase.svg" alt="" /></div>
					<Smiley className="deco" />
					<img className="deco" src="/stickers/kringel-schwarz.svg" alt="" />
				</div>
			</section>

			<div className="contact-page__notes">
				{notes.map(note => (
					<a key={note.href} href={note.href} {...external}>
						<img src={`/pictograms/${note.icon}.svg`} alt="" />
						<h2>{note.title}</h2>
						<p>{note.detail}</p>
						<span>{note.action} <Icon name="external" size={18} /></span>
					</a>
				))}
			</div>

			<div className="contact-page__profiles">
				{profiles.map(profile => (
					<section key={profile.title}>
						<h2>{profile.title}</h2>
						<ul>
							{profile.links.map(link => (
								<li key={link.href}>
									<a href={link.href} {...external}>
										<img src={`/pictograms/${link.icon}.svg`} alt="" />
										<span>{link.title}<small>{link.detail}</small></span>
										<Icon name="external" />
									</a>
								</li>
							))}
						</ul>
					</section>
				))}
			</div>
		</div>
	);
}
