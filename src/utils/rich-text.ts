/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

export type RichTextStyle = 'bold' | 'italic' | 'strike' | 'accent' | 'highlight';
export type RichTextNode = string | { style: RichTextStyle; source: string; children: RichTextNode[] };

const styles: Record<string, RichTextStyle> = { '*': 'bold', '_': 'italic', '~': 'strike', '%': 'accent', '#': 'highlight' };

const isBox = (node: RichTextNode | undefined) => typeof node === 'object' && (node.style === 'accent' || node.style === 'highlight');

/** Parses inline markers: *bold*, _italic_, ~strike~, %accent% and #highlight#. They can be nested. */
export function parseRichText(text: string): RichTextNode[] {
	const nodes = text.split(/(\*[^*]+\*|_[^_]+_|~[^~]+~|#[^#]+#|%[^%]+%)/).map((part, index): RichTextNode => {
		// split() puts the matches at the odd positions
		if (index % 2 === 0) return part;
		const source = part.slice(1, -1);
		return { style: styles[part[0]], source, children: parseRichText(source) };
	});
	// A space between two boxes would show up as a gap
	return nodes.filter((node, index) => {
		if (typeof node === 'object') return true;
		const isGap = !node.trim() && isBox(nodes[index - 1]) && isBox(nodes[index + 1]);
		return node !== '' && !isGap;
	});
}
