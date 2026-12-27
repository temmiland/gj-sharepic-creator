/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { Icon } from '@/components/atoms/Icon';
import './Header.scss';

export function Header() {
	const [open, setOpen] = useState(false);

	return (
		<header className="site-header" onKeyDown={event => {
			if (event.key === 'Escape') setOpen(false);
		}} onBlur={event => {
			if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
		}}>
			<div className="site-width site-header__inner">
				<Link className="brand" to="/" onClick={() => setOpen(false)}>
					<span className="brand__logo">Grüne<br /><span>Jugend</span></span>
					<span className="brand__name">Sharepic Creator</span>
				</Link>
				<button type="button" className="site-header__toggle icon-button" aria-expanded={open} aria-controls="navigation" aria-label="Menü" onClick={() => setOpen(!open)}>
					<Icon name={open ? 'close' : 'menu'} />
				</button>
				<nav id="navigation" aria-label="Hauptnavigation" className={open ? 'is-open' : ''} onClick={() => setOpen(false)}>
					<NavLink to="/vorlagen">Vorlagen</NavLink>
					<NavLink to="/anleitung">Anleitung</NavLink>
					<a href="https://gj-sachsen.de" target="_blank" rel="noopener noreferrer">GJ Sachsen <Icon name="external" size={16} /></a>
					<a className="pill" href="https://buymeacoffee.com/temmiland" target="_blank" rel="noopener noreferrer">
						<Icon name="heart" size={18} />Unterstützen
					</a>
				</nav>
			</div>
		</header>
	);
}
