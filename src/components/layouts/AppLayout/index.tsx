/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { Footer } from '@/components/organisms/Footer';
import { Header } from '@/components/organisms/Header';
import './AppLayout.scss';

export function AppLayout({ children }: { children: React.ReactNode }) {
	const { pathname } = useLocation();

	useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

	return (
		<>
			<Header />
			<main className="app-main">{children}</main>
			<Footer />
		</>
	);
}
