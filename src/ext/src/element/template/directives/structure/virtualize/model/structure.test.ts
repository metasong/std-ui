import { describe, expect, it } from 'vitest';
import { RowOpType, type RowOp } from '@std-ui/core';
import { RowModel } from './layout.js';
import { ListStructure } from './structure.js';

interface Item {
	id: number;
	header: boolean;
}

const EST = 20;
const heightOf = (it: Item) => 10 + (it.id % 7) * 3;

/** Small deterministic generator so a failure replays. */
const rng = (seed: number) => () => {
	seed = (seed * 1664525 + 1013904223) >>> 0;
	return seed / 2 ** 32;
};

const modelFrom = (items: readonly Item[]) => {
	const m = new RowModel(EST, 2);
	m.configure(EST, 2, items.length);
	items.forEach((it, i) => m.setHeight(i, heightOf(it)));
	return m;
};

describe('RowModel.insertRows / removeRows', () => {
	it('match a model built from scratch, prefix sums included', () => {
		const m = new RowModel(EST, 2);
		m.configure(EST, 2, 10);
		for (let i = 0; i < 10; i++) m.setHeight(i, 10 + i);
		m.offset(10); // fill the prefix cache so the splice has something to keep

		m.insertRows(4, 3);
		m.removeRows(0, 2);

		const heights = [12, 13, 0, 0, 0, 14, 15, 16, 17, 18, 19];
		const expected = new RowModel(EST, 2);
		expected.configure(EST, 2, heights.length);
		heights.forEach((h, i) => h && expected.setHeight(i, h));
		expect(m.rows).toBe(expected.rows);
		for (let r = 0; r <= m.rows; r++) expect(m.offset(r)).toBe(expected.offset(r));
		expect(m.total()).toBe(expected.total());
		expect(m.measuredAverage()).toBe(expected.measuredAverage());
	});

	it('work on a model with nothing measured', () => {
		const m = new RowModel(EST, 0);
		m.configure(EST, 0, 5);
		m.insertRows(2, 5);
		m.removeRows(0, 3);
		expect(m.rows).toBe(7);
		expect(m.total()).toBe(7 * EST);
	});
});

describe('ListStructure.stackAt', () => {
	// Levels by index: 0 and 10 are 1; 4, 6 and 13 are 2; 5 is 3.
	const levels: Record<number, number> = { 0: 1, 4: 2, 5: 3, 6: 2, 10: 1, 13: 2 };
	const list = Array.from({ length: 20 }, (_, i) => ({ id: i }));
	const s = new ListStructure((it: { id: number }) => levels[it.id] ?? 0);
	s.reset(list);

	it('is empty before the first header', () => {
		const none = new ListStructure((it: { id: number }) => (it.id >= 3 ? 1 : 0));
		none.reset(list);
		expect(none.stackAt(2)).toEqual([]);
	});

	it('lists the closest header of each lower level, outermost first', () => {
		expect(s.stackAt(3)).toEqual([0]);
		expect(s.stackAt(5)).toEqual([0, 4, 5]);
		expect(s.stackAt(7)).toEqual([0, 6]); // 6 closed the level 3 header at 5
		expect(s.stackAt(10)).toEqual([10]);
		expect(s.stackAt(19)).toEqual([10, 13]);
	});

	it('treats true as level 1 and ignores 0 and false', () => {
		const flags = new ListStructure((it: { id: number }) => (it.id === 2 ? true : it.id === 3 ? 0 : it.id === 4 ? false : 0));
		flags.reset(list);
		expect(flags.headers).toEqual([2]);
		expect(flags.levels).toEqual([1]);
	});

	it('stays right after replayed edits', () => {
		const edited = list.slice();
		const added = [{ id: 100 }, { id: 101 }];
		const t = new ListStructure((it: { id: number }) => (it.id === 101 ? 1 : (levels[it.id] ?? 0)));
		t.reset(list);
		edited.splice(5, 0, ...added); // 101 becomes a level 1 header at index 6
		t.apply([{ type: RowOpType.Insert, index: 5, items: added }], edited);
		const fresh = new ListStructure((it: { id: number }) => (it.id === 101 ? 1 : (levels[it.id] ?? 0)));
		fresh.reset(edited);
		expect(t.headers).toEqual(fresh.headers);
		expect(t.levels).toEqual(fresh.levels);
		expect(t.stackAt(8)).toEqual(fresh.stackAt(8));
	});
});

describe('ListStructure.apply', () => {
	const make = (n: number, from = 0): Item[] => Array.from({ length: n }, (_, i) => ({ id: from + i, header: (from + i) % 5 === 0 }));

	it('replays random inserts and removes to the same state as a rebuild', () => {
		const random = rng(7);
		let nextId = 1000;
		for (let round = 0; round < 40; round++) {
			let list = make(10 + Math.floor(random() * 40));
			const s = new ListStructure((it: Item) => it.header);
			s.reset(list);
			const model = modelFrom(list);
			model.offset(list.length);
			for (const it of list) s.sizes.set(it, heightOf(it));

			const ops: RowOp<unknown>[] = [];
			for (let k = 0; k < 6; k++) {
				const next = list.slice();
				if (random() < 0.5 || next.length < 4) {
					const index = Math.floor(random() * (next.length + 1));
					const items = make(1 + Math.floor(random() * 4), nextId).map((it, j) => ({ ...it, id: nextId + j, header: random() < 0.3 }));
					nextId += items.length;
					next.splice(index, 0, ...items);
					ops.push({ type: RowOpType.Insert, index, items });
				} else {
					const index = Math.floor(random() * (next.length - 1));
					const items = next.splice(index, 1 + Math.floor(random() * 3));
					ops.push({ type: RowOpType.Remove, index, items });
				}
				list = next;
			}

			const remap = s.apply(ops, list, model);
			expect(remap).toBeDefined();

			const fresh = new ListStructure((it: Item) => it.header);
			fresh.reset(list);
			expect(s.headers).toEqual(fresh.headers);
			expect(s.items).toBe(list);

			// Inserted rows are not measured yet; every surviving row keeps its measured height.
			for (let i = 0; i < list.length; i++) {
				const measured = s.sizes.has(list[i]);
				expect(model.height(i)).toBe(measured ? heightOf(list[i]) : EST);
			}
			expect(model.rows).toBe(list.length);
		}
	});

	it('maps rows of the old list to the new one', () => {
		const list = make(10);
		const s = new ListStructure();
		s.reset(list);
		const added = make(2, 100);
		const afterInsert = [...list.slice(0, 3), ...added, ...list.slice(3)];
		const afterRemove = afterInsert.filter((it) => it.id !== 5 && it.id !== 6);
		const remap = s.apply(
			[
				{ type: RowOpType.Insert, index: 3, items: added },
				{ type: RowOpType.Remove, index: 7, items: afterInsert.slice(7, 9) },
			],
			afterRemove,
		)!;
		expect(remap(1)).toBe(1);
		expect(remap(3)).toBe(5); // pushed down by the insert
		expect(remap(6)).toBe(-1); // removed
		expect(remap(9)).toBe(9);
	});

	it('gives up, touching nothing, on a move or on ops that do not match the list', () => {
		const list = make(5);
		const s = new ListStructure((it: Item) => it.header);
		s.reset(list);
		const model = modelFrom(list);
		const headers = s.headers.slice();

		expect(s.apply([{ type: RowOpType.Move, from: 0, to: 2 }], list, model)).toBeUndefined();
		expect(s.apply([{ type: RowOpType.Insert, index: 0, items: make(1, 50) }], list, model)).toBeUndefined();
		expect(model.rows).toBe(5);
		expect(s.headers).toEqual(headers);
		expect(s.items).toBe(list);
	});

	it('forgets the sizes of removed rows', () => {
		const list = make(4);
		const s = new ListStructure();
		s.reset(list);
		for (const it of list) s.sizes.set(it, 12);
		s.apply([{ type: RowOpType.Remove, index: 1, items: [list[1]] }], [list[0], list[2], list[3]]);
		expect(s.sizes.has(list[1])).toBe(false);
		expect(s.sizes.size).toBe(3);
	});

	it('replaces rows in place: size follows the slot, headers are asked again, the count stays', () => {
		const list: Item[] = [{ id: 0, header: false }, { id: 1, header: true }, { id: 2, header: false }];
		const s = new ListStructure((it: Item) => it.header);
		s.reset(list);
		s.sizes.set(list[1], 40);
		const next = { id: 11, header: false };
		const after = [list[0], next, list[2]];
		const remap = s.apply([{ type: RowOpType.Replace, index: 1, items: [next], replaced: [list[1]] }], after)!;
		expect(s.items).toBe(after);
		expect(s.headers).toEqual([]);
		expect(s.sizes.has(list[1])).toBe(false);
		expect(s.sizes.get(next)).toBe(40);
		expect([0, 1, 2].map(remap)).toEqual([0, 1, 2]);
	});
});
