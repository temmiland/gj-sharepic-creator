/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { Link, isRouteErrorResponse, useRouteError } from 'react-router';
import { AppLayout } from '@/components/layouts/AppLayout';
import './RouteError.scss';

export function RouteError() {
	const error = useRouteError();
	const notFound = isRouteErrorResponse(error) && error.status === 404;

	return (
		<AppLayout>
			<div className="error-page" role="alert">
				<p className="error-page__art" aria-hidden="true">
					<img src="/stickers/zacken-lavendel.svg" alt="" />
					<img src="/stickers/megafon-pink.svg" alt="" />
				</p>
				<h1>{notFound ? 'Seite nicht gefunden' : 'Da ist etwas kaputtgegangen'}</h1>
				<p>{notFound ? 'Unter dieser Adresse gibt es nichts. Vielleicht ist der Link veraltet.' : 'Lade die Seite neu. Wenn der Fehler bleibt, sag uns gerne über die Kontaktseite Bescheid.'}</p>
				<div>
					{!notFound && <button type="button" className="pill pill--dark" onClick={() => window.location.reload()}>Neu laden</button>}
					<Link className="pill" to="/">Zur Startseite</Link>
				</div>
			</div>
		</AppLayout>
	);
}
