export function snapAxis(position: number, size: number, extent: number, tolerance: number) {
	const center = (extent - size) / 2;
	for (const [offset, guide] of [[center, extent / 2], [0, 0], [extent - size, extent]]) {
		if (Math.abs(position - offset) <= tolerance) return { position: offset, guide };
	}
	return { position, guide: null };
}
