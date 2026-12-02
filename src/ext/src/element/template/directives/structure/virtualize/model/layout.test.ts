import { describe, expect, it } from 'vitest';
import { computeWindow, RowModel, scrollTarget, spacerSize } from './layout.js';

describe('layout math', () => {
	const model = (est: number, gap: number, rows: number) => {
		const m = new RowModel(est, gap);
		m.configure(est, gap, rows);
		return m;
	};

	it('computes total height with gaps', () => {
		expect(model(10, 2, 100).total()).toBe(100 * 12 - 2);
		expect(model(10, 0, 0).total()).toBe(0);
	});

	it('windows rows with extraRows, clamped', () => {
		const m = model(10, 0, 100);
		expect(computeWindow(m, 100, 1, 0, 50, 0)).toMatchObject({ start: 0, end: 5 });
		expect(computeWindow(m, 100, 1, 500, 50, 2)).toMatchObject({ start: 48, end: 57 });
		expect(computeWindow(m, 100, 1, 10_000, 50, 2)).toMatchObject({ end: 100 });
	});

	it('windows whole rows in a grid', () => {
		const m = model(10, 0, 4); // 10 items, 3 lanes
		expect(computeWindow(m, 10, 3, 10, 5, 0)).toMatchObject({ start: 3, end: 6, startRow: 1, endRow: 2 });
		expect(computeWindow(m, 10, 3, 1000, 10, 0).end).toBe(10); // last partial row
	});

	it('spacer accounts for the gap that separates it from its neighbour', () => {
		const m = model(10, 4, 10);
		expect(spacerSize(m, 0, 3)).toBe(3 * 14 - 4);
		expect(spacerSize(m, 3, 3)).toBe(0);
	});

	it('uses measured heights for offsets and lookup', () => {
		const m = model(10, 0, 5);
		expect(m.setHeight(1, 30)).toBe(true);
		expect(m.setHeight(1, 30)).toBe(false);
		expect(m.offset(2)).toBe(40);
		expect(m.total()).toBe(10 + 30 + 30);
		expect(m.rowAt(39)).toBe(1);
		expect(m.rowAt(40)).toBe(2);
		expect(m.rowAt(9999)).toBe(4);
	});

	it('scrollTarget aligns', () => {
		const m = model(10, 0, 100);
		expect(scrollTarget(m, 100, 1, 20, 'start', 0, 50)).toBe(200);
		expect(scrollTarget(m, 100, 1, 20, 'end', 0, 50)).toBe(160);
		expect(scrollTarget(m, 100, 1, 20, 'center', 0, 50)).toBe(180);
		expect(scrollTarget(m, 100, 1, 20, 'nearest', 190, 50)).toBe(190);
		expect(scrollTarget(m, 100, 1, 20, 'nearest', 300, 50)).toBe(200);
		expect(scrollTarget(model(10, 0, 25), 100, 4, 9, 'start', 0, 50)).toBe(20); // row 2
	});
});
