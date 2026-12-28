/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { useRef } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { useKeyboardViewport } from '@/hooks/useKeyboardViewport';

const viewport = Object.assign(new EventTarget(), { height: 800, offsetTop: 0, scale: 1 });

function Workspace() {
	const root = useRef<HTMLDivElement>(null);
	useKeyboardViewport(root);
	return <div ref={root} data-testid="root"><input type="text" /><input type="range" /></div>;
}

const resize = (changes: Partial<typeof viewport>) => act(() => {
	Object.assign(viewport, changes);
	viewport.dispatchEvent(new Event('resize'));
});
const root = () => screen.getByTestId('root');

beforeEach(() => {
	Object.assign(viewport, { height: 800, offsetTop: 0, scale: 1 });
	vi.stubGlobal('visualViewport', viewport);
	vi.stubGlobal('innerHeight', 800);
	vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { callback(0); return 0; });
	render(<Workspace />);
});

describe('useKeyboardViewport', () => {
	it('fits the editor above the keyboard and back', () => {
		act(() => screen.getByRole('textbox').focus());
		expect(root()).not.toHaveClass('editor--typing');
		resize({ height: 450, offsetTop: 20 });
		expect(root()).toHaveClass('editor--typing');
		expect(root().style.getPropertyValue('--keyboard-height')).toBe('450px');
		expect(root().style.getPropertyValue('--keyboard-top')).toBe('20px');
		resize({ height: 800 });
		expect(root()).not.toHaveClass('editor--typing');
	});

	it('also works if the window shrinks with the keyboard', () => {
		act(() => screen.getByRole('textbox').focus());
		vi.stubGlobal('innerHeight', 450);
		resize({ height: 450 });
		expect(root()).toHaveClass('editor--typing');
	});

	it.each([
		['browser bars', 'textbox', { height: 740 }],
		['zooming in', 'textbox', { height: 400, scale: 2 }],
		['fields without a keyboard', 'slider', { height: 450 }],
	])('ignores %s', (_, role, changes) => {
		act(() => screen.getByRole(role).focus());
		resize(changes);
		expect(root()).not.toHaveClass('editor--typing');
	});
});
