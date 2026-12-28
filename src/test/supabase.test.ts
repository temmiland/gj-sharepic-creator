/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { afterEach, expect, it, vi } from 'vitest';
import { sharepicTemplates, storyTemplates } from '@/constants/templates';
import { stateToTemplate, templateToState } from '@/utils/template-state';
import { getCanvasConfig } from '@/constants/canvas';

const live = import.meta.env.VITE_GJ_LOCAL_INTEGRATION === '1';

function configure() {
	if (live) {
		expect(import.meta.env.VITE_SUPABASE_URL).toMatch(/^http:\/\/(localhost|127\.0\.0\.1):\d+\/?$/);
		expect(import.meta.env.VITE_SUPABASE_ANON_KEY).toBeTruthy();
	} else {
		vi.stubEnv('VITE_SUPABASE_URL', 'https://test.invalid');
		vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'test-key');
	}
}

afterEach(() => {
	vi.unstubAllEnvs();
	vi.restoreAllMocks();
	vi.resetModules();
});

it.each([sharepicTemplates[0], storyTemplates[0]])('Supabase: share, read and submit $templateType', async source => {
	const template = stateToTemplate(templateToState(source), getCanvasConfig(source.templateType));
	const requests: string[] = [];
	let sharedId = '';
	configure();
	if (!live) {
		vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init = {}) => {
			const url = new URL(input instanceof Request ? input.url : String(input));
			const table = url.pathname.split('/').pop();
			requests.push(`${init.method} ${table}`);
			if (table === 'default_templates') {
				expect(url.searchParams.get('enabled')).toBe('eq.true');
				expect(url.searchParams.get('template_type')).toBe(`eq.${source.templateType}`);
				return Response.json([{ template }]);
			}
			const body = JSON.parse(String(init.body));
			if (table === 'get_shared_template') return Response.json(body.template_id === sharedId ? template : null);
			expect(body.template).toEqual(template);
			if (table === 'template_submissions') {
				expect(body.message).toBe('Test');
				return new Response(null, { status: 201 });
			}
			sharedId = body.id;
			// Asking for the row back would need permission to read the table
			expect(new Headers(init.headers).get('Prefer') ?? '').not.toContain('return=representation');
			return new Response(null, { status: 201 });
		});
	}
	const api = await import('@/services/templates');
	const defaults = await api.loadServerTemplates(source.templateType);
	expect(defaults.every(item => item.templateType === source.templateType)).toBe(true);
	const id = await api.createSharedTemplate(template);
	expect(await api.loadSharedTemplate(id)).toEqual({ ...template, id });
	expect(await api.loadSharedTemplate(crypto.randomUUID())).toBeNull();
	await api.submitTemplateForReview(template, ' Test ');
	if (!live) expect(requests).toEqual(['GET default_templates', 'POST shared_templates', 'POST get_shared_template', 'POST get_shared_template', 'POST template_submissions']);
});

it('Supabase: uploads an image and reads it through the public URL', async () => {
	configure();
	const filename = `test-${crypto.randomUUID()}.png`;
	const png = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='), char => char.charCodeAt(0));
	if (!live) {
		vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
			const path = new URL(String(input)).pathname;
			if (init?.method === 'POST') {
				expect(path).toBe(`/storage/v1/object/images/${filename}`);
				return Response.json({ Key: `images/${filename}` });
			}
			expect(path).toBe(`/storage/v1/object/public/images/${filename}`);
			return new Response(png);
		});
	}
	const { getSupabase } = await import('@/services/supabase');
	const bucket = (await getSupabase()).storage.from('images');
	const { data, error } = await bucket.upload(filename, png, { contentType: 'image/png', upsert: false });
	expect(error).toBeNull();
	const response = await fetch(bucket.getPublicUrl(data!.path).data.publicUrl);
	expect(new Uint8Array(await response.arrayBuffer())).toEqual(png);
});
