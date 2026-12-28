/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { Editor } from '@/components/pages/Editor';
import { sharepicTemplates } from '@/constants/templates';
import { readLastDraft, readTabDraft, writeTabDraft } from '@/utils/draft-storage';
import { loadCustomTemplates, saveCustomTemplate, toOwnTemplate } from '@/utils/template-storage';
import { encodeTemplateForUrl } from '@/utils/template-url';

const climate = sharepicTemplates.find(({ id }) => id === 'climate')!;
const canvas = () => document.querySelector<HTMLElement>('.editor__canvas .sharepic-canvas')!;
const open = (url: string) => render(<MemoryRouter initialEntries={[url]}><Editor type="sharepic" /></MemoryRouter>);
const edit = (text: string) => {
	if (!screen.queryByRole('textbox', { name: 'Überschrift' })) fireEvent.click(screen.getAllByRole('button', { name: /^Überschrift \S+/ })[0]);
	fireEvent.change(screen.getByRole('textbox', { name: 'Überschrift' }), { target: { value: text } });
};
/** Opens an address like typing it into the address bar. */
const openFresh = (url: string) => {
	window.history.replaceState(null, '', url);
	return open(url);
};
const sharedLink = () => `/sharepics?t=${encodeTemplateForUrl({ ...climate, id: 'shared', name: 'Geteilt' })}`;

beforeEach(() => {
	localStorage.clear();
	sessionStorage.clear();
	window.history.replaceState(null, '', '/');
	vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
});

describe('Last draft', () => {
	it('survives opening a shared link', () => {
		const own = openFresh('/sharepics?vorlage=energy');
		edit('Mein Entwurf');
		own.unmount();
		openFresh(sharedLink()).unmount();
		openFresh('/sharepics');
		expect(canvas()).toHaveTextContent('Mein Entwurf');
	});

	it('is replaced once the shared template is edited', () => {
		const shared = openFresh(sharedLink());
		edit('Geändert');
		shared.unmount();
		openFresh('/sharepics');
		expect(canvas()).toHaveTextContent('Geändert');
	});

	it('can be deleted to start over', () => {
		vi.stubGlobal('confirm', () => true);
		openFresh('/sharepics?vorlage=climate');
		edit('Privat');
		fireEvent(window, new Event('pagehide'));
		fireEvent.click(screen.getByRole('tab', { name: 'Speichern' }));
		fireEvent.click(screen.getByRole('button', { name: 'Entwurf löschen' }));
		expect(canvas()).toHaveTextContent('Laut sein');
		expect(screen.getByRole('tab', { name: 'Vorlagen' })).toHaveAttribute('aria-selected', 'true');
		expect(JSON.stringify([{ ...localStorage }, { ...sessionStorage }])).not.toContain('Privat');
	});
});

describe('Draft of a page', () => {
	it('returns after a reload, but not when the template link is opened again', () => {
		const first = openFresh('/sharepics?vorlage=climate');
		edit('Bearbeitet');
		first.unmount();
		const reloaded = open('/sharepics?vorlage=climate');
		expect(canvas()).toHaveTextContent('Bearbeitet');
		reloaded.unmount();
		openFresh('/sharepics?vorlage=climate');
		expect(canvas()).toHaveTextContent('Klima');
	});

	it('brings an unchanged shared template back after a reload', () => {
		openFresh(sharedLink()).unmount();
		open('/sharepics');
		expect(canvas()).toHaveTextContent('Klima');
		expect(readLastDraft('sharepic')).toBeNull();
	});

	it('keeps only the five newest', () => {
		for (let index = 1; index <= 7; index++) writeTabDraft(`page-${index}`, climate);
		expect([1, 2, 3, 4, 5, 6, 7].filter(index => readTabDraft(`page-${index}`))).toEqual([3, 4, 5, 6, 7]);
	});
});

describe('Shared templates', () => {
	it('are saved once, however often the link is opened', () => {
		for (let count = 0; count < 3; count++) openFresh(sharedLink()).unmount();
		expect(loadCustomTemplates().map(({ name }) => name)).toEqual(['Geteilt']);
	});

	it('can not be undone back to the template before', () => {
		openFresh(sharedLink());
		expect(screen.getByRole('button', { name: 'Rückgängig' })).toBeDisabled();
	});

	it('match the own version whatever the order of the keys, but never overwrite a changed one', () => {
		const own = { ...climate, id: 'own' };
		saveCustomTemplate(own);
		const reordered = Object.fromEntries(Object.entries({ ...climate, id: 'other' }).reverse()) as unknown as typeof climate;
		expect(toOwnTemplate(reordered).id).toBe('own');
		saveCustomTemplate({ ...own, name: 'Geändert' });
		expect(toOwnTemplate(reordered).id).not.toBe('own');
	});
});
