/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

import { describe, expect, it } from 'vitest';
import { parseHeadingLine } from '@/utils/heading-segments';
import { parseRichText, type RichTextNode } from '@/utils/rich-text';
import { toggleLineMarker, toggleMarker } from '@/utils/toggle-marker';

/** Highlighted parts in brackets, so edges and spaces are easy to read. */
const show = (line: string) => parseHeadingLine(line).map(({ text, highlighted }) => highlighted ? `[${text}]` : text).join('');

describe('parseHeadingLine', () => {
	it.each([
		['retten statt', 'retten statt'],
		['*Menschen', '[Menschen]'],
		['retten #statt#', 'retten [statt]'],
		['retten #statt# ', 'retten [statt]'],
		['retten #statt #', 'retten [statt]'],
		['# retten#statt', '[retten]statt'],
		['#retten #statt', '[retten] statt'],
		['#retten# #statt#', '[retten statt]'],
		['*retten #statt#', '[retten statt]'],
		['Platz #1', 'Platz #1'],
		['*', ''],
		['   ', ''],
	])('%j → %j', (line, expected) => expect(show(line)).toBe(expected));
});

/** The selection is written as ‹…› in input and output. */
function toggle(input: string, marker = '#') {
	const start = input.indexOf('‹');
	const end = input.indexOf('›') - 1;
	const result = toggleMarker(input.replace(/[‹›]/g, ''), start, end, marker);
	return `${result.value.slice(0, result.start)}‹${result.value.slice(result.start, result.end)}›${result.value.slice(result.end)}`;
}

describe('toggleMarker', () => {
	it.each([
		['retten ‹statt›', 'retten #‹statt›#'],
		['retten #‹statt›#', 'retten ‹statt›'],
		['retten ‹#statt#›', 'retten ‹statt›'],
		['retten‹ statt ›jetzt', 'retten #‹statt›# jetzt'],
		['retten st‹›att', 'retten #‹statt›#'],
		['‹retten #sta›tt#', '#‹retten sta›tt#'],
		['#eins ‹zwei› drei#', '#eins #‹zwei›# drei#'],
		['‹retten\nstatt›', '#‹retten#\n#statt›#'],
		['‹›', '‹›'],
	])('%j → %j', (input, expected) => expect(toggle(input)).toBe(expected));
});

describe('toggleLineMarker', () => {
	it.each([
		['eins\nzwei', 6, '*', 'eins\n*zwei', 7],
		['eins\n*zwei', 7, '*', 'eins\nzwei', 6],
		['eins', 0, '*', '*eins', 1],
		['*eins', 0, '*', 'eins', 0],
		['', 0, '*', '*', 1],
	])('%j at %i', (value, cursor, marker, expected, newCursor) => {
		expect(toggleLineMarker(value, cursor, cursor, marker)).toEqual({ value: expected, start: newCursor, end: newCursor });
	});
});

describe('parseRichText', () => {
	const show = (nodes: RichTextNode[]): string => nodes.map(node => typeof node === 'string' ? node : `<${node.style}>${show(node.children)}</>`).join('');

	it.each([
		['nur Text', 'nur Text'],
		['*fett* und _kursiv_', '<bold>fett</> und <italic>kursiv</>'],
		['%Kasten mit *fett*%', '<accent>Kasten mit <bold>fett</></>'],
		['%eins% #zwei#', '<accent>eins</><highlight>zwei</>'],
		['*eins* *zwei*', '<bold>eins</> <bold>zwei</>'],
		['5 * 3', '5 * 3'],
	])('%j → %j', (text, expected) => expect(show(parseRichText(text))).toBe(expected));
});
