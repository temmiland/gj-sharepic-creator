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
import { Templates } from '@/components/pages/Templates';
import { sharepicTemplates, storyTemplates } from '@/constants/templates';
import { saveCustomTemplate } from '@/utils/template-storage';
import { encodeTemplateForUrl } from '@/utils/template-url';

function renderEditor(url: string, story = false) {
	return render(<MemoryRouter initialEntries={[url]}><Editor type={story ? 'overlay' : 'sharepic'} /></MemoryRouter>);
}

const tab = (name: string) => screen.getByRole('tab', { name });
const canvas = () => document.querySelector<HTMLElement>('.editor__canvas .sharepic-canvas')!;

beforeEach(() => {
	localStorage.clear();
	sessionStorage.clear();
	window.history.replaceState(null, '', '/');
	vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
});

describe('Editor', () => {
	it('duplicates a layer and protects the original while locked', () => {
		renderEditor('/sharepics?vorlage=climate');
		fireEvent.click(screen.getByRole('button', { name: /^Überschrift Klima/ }));
		fireEvent.click(screen.getByRole('button', { name: 'Überschrift sperren' }));
		fireEvent.keyDown(document, { key: 'Delete' });
		expect(canvas()).toHaveTextContent('Klima');
		expect(screen.queryByRole('textbox', { name: 'Überschrift' })).toBeNull();
		fireEvent.click(screen.getByRole('button', { name: 'Überschrift duplizieren' }));
		fireEvent.change(screen.getByRole('textbox', { name: 'Überschrift' }), { target: { value: 'Kopie' } });
		expect(canvas()).toHaveTextContent('Klima');
		expect(canvas()).toHaveTextContent('Kopie');
	});

	it('restores a closed tab without overriding explicit template links or other formats', () => {
		const first = renderEditor('/sharepics?vorlage=climate');
		fireEvent.click(screen.getByRole('button', { name: /^Überschrift Klima/ }));
		fireEvent.change(screen.getByRole('textbox', { name: 'Überschrift' }), { target: { value: 'Entwurf' } });
		first.unmount();
		sessionStorage.clear();
		const other = renderEditor('/story-overlays', true);
		expect(canvas()).not.toHaveTextContent('Entwurf');
		other.unmount();
		const linked = renderEditor('/sharepics?vorlage=energy');
		expect(canvas()).toHaveTextContent('Energiewende');
		linked.unmount();
		renderEditor('/sharepics');
		expect(canvas()).toHaveTextContent('Entwurf');
	});

	it('zooms only the working copy', () => {
		renderEditor('/sharepics');
		fireEvent.click(screen.getByRole('button', { name: 'Vergrößern' }));
		expect(screen.getByRole('button', { name: 'Einpassen' })).toHaveTextContent('125 %');
		expect(document.querySelector('.editor__export .sharepic-canvas')).toHaveStyle({ width: '360px' });
		fireEvent.click(screen.getByRole('button', { name: 'Einpassen' }));
		expect(screen.getByRole('button', { name: 'Einpassen' })).toHaveTextContent('100 %');
	});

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

describe('Shared links', () => {
	const open = (search: string) => {
		window.history.replaceState(null, '', `/sharepics?${search}`);
		renderEditor('/sharepics');
	};

	it('opens and saves the template, then cleans up the address', () => {
		const template = { ...sharepicTemplates.find(({ id }) => id === 'climate')!, id: 'shared', name: 'Geteilt' };
		open(`t=${encodeTemplateForUrl(template)}`);
		expect(canvas()).toHaveTextContent('Klima');
		expect(window.location.search).toBe('');
		fireEvent.click(tab('Vorlagen'));
		expect(screen.getByRole('button', { name: 'Geteilt' })).toBeInTheDocument();
	});

	it.each(['t=kaputt', `t=${encodeTemplateForUrl(storyTemplates[0])}`])('reports a broken link or the wrong format (%.12s)', search => {
		open(search);
		expect(screen.getByText('Die geteilte Vorlage konnte nicht geladen werden.')).toBeInTheDocument();
	});
});

describe('Dragging', () => {
	const pointer = (type: string, target: Element | Window, clientX: number, clientY: number, pointerId = 1) =>
		fireEvent(target, Object.assign(new MouseEvent(type, { bubbles: true, clientX, clientY }), { pointerId }));

	it('follows only the pointer that started and stops when it is cancelled', () => {
		vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ width: 360 } as DOMRect);
		renderEditor('/sharepics?vorlage=climate');
		const element = canvas().querySelector<HTMLElement>('.template-element')!;
		const start = parseInt(element.style.top);
		pointer('pointerdown', element, 0, 0);
		pointer('pointermove', window, 0, -10);
		expect(parseInt(element.style.top)).toBe(start - 10);
		pointer('pointermove', window, 0, -40, 2);
		expect(parseInt(element.style.top)).toBe(start - 10);
		pointer('pointercancel', window, 0, -10);
		pointer('pointermove', window, 0, -40);
		expect(parseInt(element.style.top)).toBe(start - 10);
		vi.restoreAllMocks();
	});
});

describe('Free photos', () => {
	it('sets the photo as background', () => {
		renderEditor('/sharepics?vorlage=climate');
		fireEvent.click(tab('Stil'));
		fireEvent.click(screen.getByRole('button', { name: 'Wald' }));
		expect(canvas().querySelector('img[src="/photos/wald.webp"]')).toBeInTheDocument();
	});

	it('undoes the photo together with its colour scheme', () => {
		renderEditor('/sharepics?vorlage=climate');
		const background = canvas().style.background;
		fireEvent.click(tab('Stil'));
		fireEvent.click(screen.getByRole('button', { name: 'Wald' }));
		expect(canvas().style.background).not.toBe(background);
		fireEvent.click(screen.getByRole('button', { name: 'Rückgängig' }));
		expect(canvas().style.background).toBe(background);
		expect(canvas().querySelector('img[src="/photos/wald.webp"]')).toBeNull();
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
		const [first, second] = canvas().querySelectorAll<HTMLElement>('.sharepic-text p');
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
		saveCustomTemplate({ ...sharepicTemplates[0], id: 'mine', name: 'Meine Vorlage' });
		const { unmount } = renderPage('/vorlagen');
		expect(screen.getByRole('link', { name: 'Meine Vorlage' })).toHaveAttribute('href', '/sharepics?vorlage=mine');
		unmount();
		renderEditor('/sharepics?vorlage=mine');
		expect(tab('Inhalt')).toHaveAttribute('aria-selected', 'true');
		expect(canvas()).toHaveTextContent('Laut sein');
	});
});
