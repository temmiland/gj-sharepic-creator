/*******************************************************************************
 * gj-sharepic-creator
 * Copyright (c) 2025-2026 temmiland
 *
 * Licensed under the Affero General Public License (AGPL) Version 3.0;
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at:
 *     - https://gjsharepics.temmi.land/license
 *******************************************************************************/

type Char = { char: string; on: boolean };
type Selection = { value: string; start: number; end: number };

/**
 * Switches an inline marker such as #…# on or off for a selection.
 * Existing pairs are resolved first, so overlapping or multi-line selections never leave
 * unpaired markers behind. Without a selection the word at the cursor is used.
 */
export function toggleMarker(value: string, start: number, end: number, marker: string): Selection {
	const chars: Char[] = [];
	let from = 0;
	let to = 0;
	let offset = 0;
	const push = (text: string, on: boolean, hidden = 0) => {
		offset += hidden;
		for (const char of text.split('')) {
			if (offset < start) from = chars.length + 1;
			if (offset < end) to = chars.length + 1;
			chars.push({ char, on });
			offset++;
		}
		offset += hidden;
	};
	const pair = new RegExp(`(\\${marker}[^\\${marker}\\n]+\\${marker})`);
	for (const part of value.split(pair)) {
		if (pair.test(part)) push(part.slice(1, -1), true, 1);
		else push(part, false);
	}

	const isSpace = (index: number) => !chars[index] || /\s/.test(chars[index].char);
	if (start === end) {
		while (from > 0 && !isSpace(from - 1)) from--;
		to = from;
		while (!isSpace(to)) to++;
	}
	while (from < to && isSpace(from)) from++;
	while (to > from && isSpace(to - 1)) to--;
	if (from >= to) return { value, start, end };

	const turnOn = chars.slice(from, to).some(item => !item.on && /\S/.test(item.char));
	for (let index = from; index < to; index++) chars[index].on = turnOn;
	// Lines are marked separately, without the spaces around the line break
	for (let index = from; index < to; index++) {
		if (chars[index].char !== '\n') continue;
		chars[index].on = false;
		for (let i = index - 1; i >= from && isSpace(i); i--) chars[i].on = false;
		for (let i = index + 1; i < to && isSpace(i); i++) chars[i].on = false;
	}

	let result = '';
	let newStart = 0;
	let newEnd = 0;
	chars.forEach((item, index) => {
		if (item.on && !chars[index - 1]?.on) result += marker;
		if (index === from) newStart = result.length;
		result += item.char;
		if (index === to - 1) newEnd = result.length;
		if (item.on && !chars[index + 1]?.on) result += marker;
	});
	return { value: result, start: newStart, end: newEnd };
}

/** Switches a marker at the start of the line in which the selection begins. */
export function toggleLineMarker(value: string, start: number, end: number, marker: string): Selection {
	const lineStart = value.lastIndexOf('\n', start - 1) + 1;
	const isOn = value.startsWith(marker, lineStart);
	const shift = isOn ? -marker.length : marker.length;
	return {
		value: value.slice(0, lineStart) + (isOn ? value.slice(lineStart + marker.length) : marker + value.slice(lineStart)),
		start: Math.max(lineStart, start + shift),
		end: Math.max(lineStart, end + shift),
	};
}
