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
import { fireEvent, render, screen, within } from '@testing-library/react';
import { FullscreenPreview } from '@/components/organisms/FullscreenPreview';
import { SelectionBar } from '@/components/organisms/SelectionBar';
import { sharepicTemplates } from '@/constants/templates';
import { SharePicProvider } from '@/context/SharePicProvider';

const onClose = vi.fn();
const dialog = () => document.querySelector('dialog')!;
const area = () => dialog().querySelector('.fullscreen-preview__area')!;
const button = (name: string) => within(dialog()).getByRole('button', { name });
const element = () => dialog().querySelector<HTMLElement>('.template-element')!;

beforeEach(() => {
	onClose.mockClear();
	vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
	// Missing in jsdom
	HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
	HTMLDialogElement.prototype.close = function () { onClose(); };
	render(
		<SharePicProvider initialTemplate={sharepicTemplates[0]}>
			<SelectionBar onEdit={() => {}} />
			<FullscreenPreview onClose={() => {}} />
		</SharePicProvider>,
	);
});

describe('Fullscreen', () => {
	it('closes with a click beside the preview', () => {
		fireEvent.click(area());
		expect(onClose).toHaveBeenCalled();
	});

	it('stays open while editing, a click beside the sheet only deselects', () => {
		fireEvent.click(button('Bearbeiten'));
		fireEvent.pointerDown(element());
		expect(screen.queryByText(/^Tippe ein Element an/)).toBeNull();
		fireEvent.pointerDown(area());
		fireEvent.click(area());
		expect(onClose).not.toHaveBeenCalled();
		expect(screen.getByText(/^Tippe ein Element an/)).toBeInTheDocument();
	});

	it('takes shortcuts and undoes while editing', () => {
		fireEvent.click(button('Bearbeiten'));
		const left = element().style.left;
		fireEvent.pointerDown(element());
		fireEvent.keyDown(document.body, { key: 'ArrowRight' });
		expect(element().style.left).toBe(`${parseInt(left) + 1}px`);
		fireEvent.click(button('Rückgängig'));
		expect(element().style.left).toBe(left);
	});

	it('ignores shortcuts in the preview', () => {
		fireEvent.click(button('Bearbeiten'));
		const count = dialog().querySelectorAll('.template-element').length;
		fireEvent.pointerDown(element());
		fireEvent.click(button('Vorschau'));
		fireEvent.keyDown(document.body, { key: 'Delete' });
		fireEvent.click(button('Bearbeiten'));
		expect(dialog().querySelectorAll('.template-element')).toHaveLength(count);
	});
});
