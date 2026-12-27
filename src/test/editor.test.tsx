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
import { GjSharePicGenerator } from '@/components/pages/GjSharePicGenerator';
import { Templates } from '@/components/pages/Templates';
import { sharepicTemplates, storyTemplates } from '@/constants/gallery';
import { saveCustomTemplateToStorage } from '@/utils/template-io';

function renderEditor(url: string, story = false) {
	return render(<MemoryRouter initialEntries={[url]}><GjSharePicGenerator story={story} /></MemoryRouter>);
}

const tab = (name: string) => screen.getByRole('tab', { name });
const canvas = () => document.getElementById('sharepic-download')!;

beforeEach(() => {
	localStorage.clear();
	vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
});

describe('Editor', () => {
	it.each([[false, 'Sharepic', '450px'], [true, 'Story-Overlay', '640px']])('opens with its own canvas (story: %s)', (story, title, height) => {
		renderEditor('/', story);
		expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
		expect(canvas()).toHaveStyle({ height });
	});

	it('opens the template from the gallery link', () => {
		renderEditor('/sharepics?vorlage=demands');
		expect(canvas()).toHaveTextContent('Das fordern wir');
		expect(tab('Inhalt')).toHaveAttribute('aria-selected', 'true');
	});

	it('edits a heading and undoes the change', () => {
		renderEditor('/sharepics?vorlage=climate');
		fireEvent.click(screen.getByRole('button', { name: /^Überschrift Klima/ }));
		fireEvent.change(screen.getByRole('textbox', { name: 'Überschrift' }), { target: { value: 'Hallo' } });
		expect(canvas()).toHaveTextContent('Hallo');
		fireEvent.click(screen.getByRole('button', { name: 'Rückgängig' }));
		expect(canvas()).toHaveTextContent('Klima');
	});

	it('can undo switching the template', () => {
		renderEditor('/sharepics?vorlage=climate');
		fireEvent.click(tab('Vorlagen'));
		fireEvent.click(screen.getByRole('button', { name: 'Demoaufruf' }));
		expect(canvas()).toHaveTextContent('Laut sein');
		fireEvent.click(screen.getByRole('button', { name: 'Rückgängig' }));
		expect(canvas()).toHaveTextContent('Klima');
	});

	it('saves a built-in template as a copy', () => {
		renderEditor('/sharepics?vorlage=climate');
		fireEvent.click(tab('Speichern'));
		fireEvent.click(screen.getByRole('button', { name: 'Speichern' }));
		fireEvent.click(tab('Vorlagen'));
		expect(screen.getByRole('heading', { name: 'Eigene Vorlagen' })).toBeInTheDocument();
		expect(screen.getAllByRole('button', { name: 'Piktogramm und Titel' })).toHaveLength(2);
	});

	it('switches tabs with the arrow keys without moving the selected element', () => {
		renderEditor('/sharepics?vorlage=climate');
		fireEvent.click(screen.getByRole('button', { name: /^Logo Sachsen/ }));
		const left = canvas().querySelector<HTMLElement>('.template-element--selected')!.style.left;
		fireEvent.keyDown(tab('Inhalt'), { key: 'ArrowRight' });
		expect(tab('Stil')).toHaveAttribute('aria-selected', 'true');
		expect(canvas().querySelector<HTMLElement>('.template-element--selected')!.style.left).toBe(left);
	});
});

describe('Free photos', () => {
	it('sets the photo as background', () => {
		renderEditor('/sharepics?vorlage=climate');
		fireEvent.click(tab('Stil'));
		fireEvent.click(screen.getByRole('button', { name: 'Wald' }));
		expect(canvas().querySelector('img[src="/photos/wald.webp"]')).toBeInTheDocument();
	});
});

describe('Stickers and plain headings', () => {
	it('adds a sticker and swaps it', () => {
		renderEditor('/sharepics?vorlage=climate');
		fireEvent.click(screen.getByRole('button', { name: 'Sticker' }));
		fireEvent.click(screen.getByRole('radio', { name: 'Megafon Pink' }));
		expect(canvas().querySelector('img[src="/stickers/megafon-pink.svg"]')).toBeInTheDocument();
	});

	it('removes the box behind a heading', () => {
		renderEditor('/sharepics?vorlage=climate');
		const line = () => canvas().querySelector<HTMLElement>('.heading-line span')!;
		expect(line().style.background).toContain('rgb(255, 255, 255)');
		fireEvent.click(screen.getByRole('button', { name: /^Überschrift Klima/ }));
		fireEvent.click(screen.getByRole('checkbox', { name: 'Kasten hinter dem Text' }));
		expect(line().style.background).not.toContain('rgb(255, 255, 255)');
	});
});

describe('Line spacing', () => {
	it('changes the space between paragraphs without moving the first one', () => {
		renderEditor('/sharepics?vorlage=schedule');
		fireEvent.click(screen.getByRole('button', { name: /^Text 14 Uhr/ }));
		fireEvent.change(screen.getByRole('slider', { name: /^Absatzabstand/ }), { target: { value: '0.2' } });
		const [first, second] = canvas().querySelectorAll<HTMLElement>('.text p');
		expect(first.style.margin).toBe('1em 0px 0px');
		expect(second.style.margin).toBe('0.2em 0px 0px');
	});

	it('changes the space between heading lines', () => {
		renderEditor('/sharepics?vorlage=climate');
		fireEvent.click(screen.getByRole('button', { name: /^Überschrift Klima/ }));
		fireEvent.change(screen.getByRole('slider', { name: /^Zeilenabstand/ }), { target: { value: '12' } });
		const lines = canvas().querySelectorAll<HTMLElement>('.heading-line');
		expect([...lines].map(line => line.style.marginTop)).toEqual(['0px', '12px']);
	});
});

describe('Templates page', () => {
	const renderPage = (url: string) => render(<MemoryRouter initialEntries={[url]}><Templates /></MemoryRouter>);

	it('lists every template and switches the format', () => {
		renderPage('/vorlagen');
		expect(screen.getAllByRole('link')).toHaveLength(sharepicTemplates.length);
		fireEvent.click(screen.getByRole('button', { name: 'Story-Overlays' }));
		expect(screen.getAllByRole('link')).toHaveLength(storyTemplates.length);
		expect(screen.getAllByRole('link')[0]).toHaveAttribute('href', expect.stringMatching(/^\/story-overlays/));
	});

	it('shows saved templates, and the editor opens them', () => {
		saveCustomTemplateToStorage({ ...sharepicTemplates[0], id: 'mine', name: 'Meine Vorlage' });
		const { unmount } = renderPage('/vorlagen');
		expect(screen.getByRole('link', { name: 'Meine Vorlage' })).toHaveAttribute('href', '/sharepics?vorlage=mine');
		unmount();
		renderEditor('/sharepics?vorlage=mine');
		expect(tab('Inhalt')).toHaveAttribute('aria-selected', 'true');
		expect(canvas()).toHaveTextContent('Laut sein');
	});
});
