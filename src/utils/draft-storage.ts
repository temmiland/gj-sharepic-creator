/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import type { SharePicTemplate, TemplateType } from '@/types/template';
import { parseTemplate } from './template-validation';

/** Drafts of this tab, newest first. They bring a page back after a reload or going back. */
const TAB_KEY = 'gj-drafts';
/** Older ones only fill up the storage */
const MAX_TAB_DRAFTS = 5;
/** The last own draft of each format, stays after closing the tab */
const lastKey = (type: TemplateType) => `gj-last-draft:${type}`;

type TabDraft = { page: string; template: SharePicTemplate };

function readTabDrafts(): TabDraft[] {
	try {
		const stored: unknown = JSON.parse(sessionStorage.getItem(TAB_KEY) ?? '[]');
		return Array.isArray(stored) ? stored : [];
	} catch {
		return [];
	}
}

export function readTabDraft(page: string): SharePicTemplate | null {
	return parseTemplate(readTabDrafts().find(draft => draft.page === page)?.template);
}

export function readLastDraft(type: TemplateType): SharePicTemplate | null {
	try {
		const draft = parseTemplate(JSON.parse(localStorage.getItem(lastKey(type)) ?? 'null'));
		return draft?.templateType === type ? draft : null;
	} catch {
		return null;
	}
}

/** Drops older drafts if the storage is full. Throws if there is no space for this one either. */
export function writeTabDraft(page: string, template: SharePicTemplate): void {
	const draft = { page, template };
	const others = readTabDrafts().filter(other => other.page !== page);
	try {
		sessionStorage.setItem(TAB_KEY, JSON.stringify([draft, ...others].slice(0, MAX_TAB_DRAFTS)));
	} catch {
		sessionStorage.setItem(TAB_KEY, JSON.stringify([draft]));
	}
}

/** Throws if the browser storage is full. */
export function writeLastDraft(template: SharePicTemplate): void {
	localStorage.setItem(lastKey(template.templateType), JSON.stringify(template));
}

export function deleteDrafts(type: TemplateType): void {
	localStorage.removeItem(lastKey(type));
	const others = readTabDrafts().filter(({ template }) => template?.templateType !== type);
	if (others.length) sessionStorage.setItem(TAB_KEY, JSON.stringify(others));
	else sessionStorage.removeItem(TAB_KEY);
}
