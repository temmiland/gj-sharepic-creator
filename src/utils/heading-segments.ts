/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

export type HeadingSegment = { text: string; highlighted: boolean };

/**
 * Splits a heading line into plain and highlighted parts.
 * A leading * highlights the whole line, #…# only the enclosed part.
 * Spaces at the edges are dropped or moved out of the highlight, so no empty colour is left over.
 */
export function parseHeadingLine(line: string): HeadingSegment[] {
	const wholeLine = line.startsWith('*');
	const text = (wholeLine ? line.slice(1) : line).trim();
	if (wholeLine) {
		const plain = text.replace(/#([^#]+)#/g, '$1').trim();
		return plain ? [{ text: plain, highlighted: true }] : [];
	}
	const segments: HeadingSegment[] = [];
	const add = (part: string, highlighted: boolean) => {
		if (!part) return;
		const last = segments[segments.length - 1];
		if (last?.highlighted === highlighted) last.text += part;
		else segments.push({ text: part, highlighted });
	};
	for (const part of text.split(/(#[^#]+#)/)) {
		const match = /^#(\s*)([^#]*?)(\s*)#$/.exec(part);
		if (!match) {
			add(part, false);
			continue;
		}
		add(match[1], false);
		add(match[2], true);
		add(match[3], false);
	}
	// A space between two highlighted parts belongs to the highlight
	const merged: HeadingSegment[] = [];
	segments.forEach((segment, index) => {
		const isGap = !segment.text.trim() && segments[index - 1]?.highlighted && segments[index + 1]?.highlighted;
		const highlighted = segment.highlighted || !!isGap;
		const last = merged[merged.length - 1];
		if (last?.highlighted === highlighted) last.text += segment.text;
		else merged.push({ text: segment.text, highlighted });
	});
	if (merged.length) {
		merged[0].text = merged[0].text.trimStart();
		merged[merged.length - 1].text = merged[merged.length - 1].text.trimEnd();
	}
	return merged.filter(segment => segment.text);
}
