import { describe, expect, it } from 'vitest';
import { CHANGES, map, render, RowOpType, t, type RowChangeReader } from '@std-ui/core';
import { flushEffects as whenFlushed } from '../../../../../core/src/reactive/effect/test-helpers.js';
import type { ItemNode as ItemNodeLike } from '../node.js';
import { store } from '../main.js';
import { stateArray } from './main.js';

interface Item {
	id: number;
}

const make = (ids: number[]) =>
	stateArray(ids.map((id) => ({ id })), (v: Item) => store(v) as unknown as ItemNodeLike<Item>);
type List = ReturnType<typeof make>;

const reader = (list: List) => (list as unknown as { [CHANGES](): RowChangeReader<object> })[CHANGES]();
const ids = (list: List) => list.peek().map((x) => x.id);
const box = () => document.createElement('div');
const texts = (c: Element) => [...c.querySelectorAll('li')].map((li) => li.textContent);

describe('stateArray change log', () => {
	it('reports each mutator as ops, in order', () => {
		const list = make([1, 2, 3]);
		const r = reader(list);
		list.push({ id: 4 });
		list.unshift({ id: 0 });
		list.pop();
		list.shift();
		list.splice(1, 1, { id: 9 });
		list.remove(0);
		list.move(0, 1);
		const ops = r.read()!;
		const { Insert, Remove, Move } = RowOpType;
		expect(ops.map((op) => op.type)).toEqual([Insert, Insert, Remove, Remove, Remove, Insert, Remove, Move]);
		expect(ops[7]).toEqual({ type: RowOpType.Move, from: 0, to: 1, count: 1 });
	});

	it('returns an empty list when nothing changed, and only what is new next time', () => {
		const list = make([1]);
		const r = reader(list);
		expect(r.read()).toEqual([]);
		list.push({ id: 2 });
		expect(r.read()).toHaveLength(1);
		expect(r.read()).toEqual([]);
	});

	it('gives each reader its own cursor', () => {
		const list = make([1]);
		const [a, b] = [reader(list), reader(list)];
		list.push({ id: 2 });
		expect(a.read()).toHaveLength(1);
		list.push({ id: 3 });
		expect(a.read()).toHaveLength(1);
		expect(b.read()).toHaveLength(2);
	});

	it('returns null after set(), and works again after', () => {
		const list = make([1]);
		const r = reader(list);
		list.set([{ id: 5 }]);
		expect(r.read()).toBeNull();
		list.push({ id: 6 });
		expect(r.read()).toHaveLength(1);
	});

	it('returns null when a reader falls too far behind', () => {
		const list = make([1]);
		const r = reader(list);
		for (let i = 0; i < 40; i++) (list.push({ id: i + 10 }), list.pop());
		expect(r.read()).toBeNull();
		list.push({ id: 1000 });
		expect(r.read()).toHaveLength(1);
	});

	it('does not log for a released reader', () => {
		const list = make([1]);
		const gone = reader(list);
		gone.release();
		const r = reader(list);
		list.push({ id: 2 });
		expect(r.read()).toHaveLength(1);
	});

	it('move rejects bad ranges', () => {
		const list = make([1, 2, 3]);
		expect(list.move(0, 3)).toBe(false);
		expect(list.move(2, 0, 2)).toBe(false);
		expect(list.move(0, 1, 0)).toBe(false);
		expect(list.move(0, 2, 2)).toBe(false);
		expect(list.move(0, 1, 2)).toBe(true);
		expect(ids(list)).toEqual([3, 1, 2]);
	});

	it('derived arrays have no change log', () => {
		const list = make([1]);
		expect(CHANGES in list.filter(() => true)).toBe(false);
	});
});

describe('map() over a stateArray applies ops', () => {
	const view = (list: List) => {
		const c = box();
		render(t`<ul>${map(list, (n) => t`<li>${n.peek().id}</li>`)}</ul>`, c);
		return c;
	};

	it('keeps untouched rows\' DOM across push, unshift, remove and move', async () => {
		const list = make([1, 2, 3]);
		const c = view(list);
		const [l1, l2, l3] = [...c.querySelectorAll('li')];
		list.push({ id: 4 });
		list.unshift({ id: 0 });
		list.remove(2);
		list.move(0, 3);
		await whenFlushed();
		expect(texts(c)).toEqual(['1', '3', '4', '0']);
		const now = [...c.querySelectorAll('li')];
		expect(now[0]).toBe(l1);
		expect(now[1]).toBe(l3);
		expect(l2.isConnected).toBe(false);
	});

	it('moves a block of rows', async () => {
		const list = make([1, 2, 3, 4, 5]);
		const c = view(list);
		list.move(1, 3, 2);
		await whenFlushed();
		expect(texts(c)).toEqual(['1', '4', '5', '2', '3']);
	});

	it('switches to the empty row and back', async () => {
		const list = make([1]);
		const c = box();
		render(t`<ul>${map(list, (n) => t`<li>${n.peek().id}</li>`, { empty: () => t`<li>none</li>` })}</ul>`, c);
		list.clear();
		await whenFlushed();
		expect(texts(c)).toEqual(['none']);
		list.push({ id: 7 }, { id: 8 });
		await whenFlushed();
		expect(texts(c)).toEqual(['7', '8']);
		list.remove(0);
		list.remove(0);
		await whenFlushed();
		expect(texts(c)).toEqual(['none']);
	});

	it('falls back to a full diff after set()', async () => {
		// Keyed, so set() swaps in new nodes instead of rewriting the old ones (the rows print a static id).
		const list = stateArray([{ id: 1 }, { id: 2 }], (v: Item) => store(v) as unknown as ItemNodeLike<Item>, { key: (v) => v.id });
		const c = view(list);
		list.set([{ id: 5 }, { id: 6 }, { id: 7 }]);
		await whenFlushed();
		expect(texts(c)).toEqual(['5', '6', '7']);
		list.push({ id: 8 });
		await whenFlushed();
		expect(texts(c)).toEqual(['5', '6', '7', '8']);
	});

	it('still diffs a derived list', async () => {
		const list = make([1, 2, 3, 4]);
		const c = box();
		const even = list.filter((v) => v.id % 2 === 0);
		render(t`<ul>${map(even, (n) => t`<li>${n.peek().id}</li>`)}</ul>`, c);
		list.push({ id: 6 });
		await whenFlushed();
		expect(texts(c)).toEqual(['2', '4', '6']);
	});

	it('matches a full render after random edits', async () => {
		let seed = 12345;
		const rand = (n: number) => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff), seed % n);
		const list = make([1, 2, 3]);
		const c = view(list);
		let next = 100;
		for (let step = 0; step < 300; step++) {
			const n = list.peek().length;
			const batch = 1 + rand(3);
			for (let k = 0; k < batch; k++) {
				const len = list.peek().length;
				switch (rand(7)) {
					case 0: list.push({ id: next++ }); break;
					case 1: list.unshift({ id: next++ }); break;
					case 2: list.pop(); break;
					case 3: list.shift(); break;
					case 4: if (len) list.splice(rand(len), rand(3), ...(rand(2) ? [{ id: next++ }] : [])); break;
					case 5: if (len > 1) { const count = 1 + rand(len); const from = rand(len - count + 1); list.move(from, rand(len - count + 1), count); } break;
					default: if (len) list.remove(rand(len));
				}
			}
			await whenFlushed();
			expect(texts(c), `step ${step} (from length ${n})`).toEqual(ids(list).map(String));
		}
	});
});
