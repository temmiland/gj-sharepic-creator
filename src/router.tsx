/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { lazy, Suspense } from 'react';
import { createBrowserRouter, Outlet } from 'react-router';
import { AppLayout } from '@/components/layouts/AppLayout';
import { Home } from '@/components/pages/Home';
import { RouteError } from '@/components/pages/RouteError';

const Editor = lazy(() => import('@/components/pages/Editor').then(module => ({ default: module.Editor })));
const Templates = lazy(() => import('@/components/pages/Templates').then(module => ({ default: module.Templates })));
const Guide = lazy(() => import('@/components/pages/Guide').then(module => ({ default: module.Guide })));
const Contact = lazy(() => import('@/components/pages/Contact').then(module => ({ default: module.Contact })));
const Privacy = lazy(() => import('@/components/pages/Privacy').then(module => ({ default: module.Privacy })));
const Imprint = lazy(() => import('@/components/pages/Imprint').then(module => ({ default: module.Imprint })));

const editorFallback = <p role="status" className="site-width">Editor wird geladen …</p>;

export const router = createBrowserRouter([
	{
		element: <AppLayout><Suspense><Outlet /></Suspense></AppLayout>,
		errorElement: <RouteError />,
		children: [
			{ path: '/', element: <Home /> },
			{ path: '/sharepics', element: <Suspense fallback={editorFallback}><Editor type="sharepic" /></Suspense> },
			{ path: '/story-overlays', element: <Suspense fallback={editorFallback}><Editor type="overlay" /></Suspense> },
			{ path: '/vorlagen', element: <Templates /> },
			{ path: '/anleitung', element: <Guide /> },
			{ path: '/kontakt', element: <Contact /> },
			{ path: '/datenschutz', element: <Privacy /> },
			{ path: '/impressum', element: <Imprint /> },
		],
	},
]);
