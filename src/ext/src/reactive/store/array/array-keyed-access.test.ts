import { describe, expect, it } from 'vitest';
import { effect, map, render, state, t } from '@std-ui/core';
import { flushEffects as whenFlushed } from '../../../../../core/src/reactive/effect/test-helpers.js';
import { store } from '../main.js';
import { stateArray } from './main.js';
import type { KeyedStateArray } from './types.js';

interface Doc {
	id: number;
	title: string;
}

const docs = (list: Doc[] = []) => stateArray(list, (v: Doc) => state(v), { key: (v) => v.id });
/** Items as branches, so a map() row can read 	odo.title like the other tests do. */
const rows = (list: Doc[]) => stateArray(list, (v: Doc) => store(v) as never, { key: (v) => v.id });

/** Runs `read` in an effect and returns what it saw, one entry per run. */
function watch<R>(read: () => R): R[] {
	const seen: R[] = [];
	effect(() => void seen.push(read()));
	return seen;
}

describe('keyed stateArray: byKey', () => {
	it('finds a node by key, tracked and untracked', () => {
		const list = docs([{ id: 1, title: 'a' }, { id: 2, title: 'b' }]);
		expect(list.byKey(2)).toBe(list[1]);
		expect(list.peekByKey(1)).toEqual({ id: 1, title: 'a' });
		expect(list.getByKey(2)).toEqual({ id: 2, title: 'b' });
		expect(list.hasKey(2)).toBe(true);
		expect(list.hasKey(9)).toBe(false);
		expect(list.byKey(9)).toBeUndefined();
		expect(list.peekHasKey(2)).toBe(true);
		expect(list.peekHasKey(9)).toBe(false);
	});

	it('hasKey is tracked and re-runs only when its key appears or goes; peekHasKey is not', async () => {
		const list = docs([{ id: 1, title: 'a' }]);
		const tracked = watch(() => list.hasKey(2));
		const peeked = watch(() => list.peekHasKey(2));
		await whenFlushed();
		list.upsert({ id: 3, title: 'c' }); // another key
		await whenFlushed();
		list.upsert({ id: 2, title: 'b' });
		await whenFlushed();
		list.upsert({ id: 2, title: 'bb' }); // same key, new value: no change for hasKey
		await whenFlushed();
		list.removeKey(2);
		await whenFlushed();
		expect(tracked).toEqual([false, true, false]);
		expect(peeked).toEqual([false]);
	});

	it('re-runs a reader only when its own key appears or goes', async () => {
		const list = docs([{ id: 1, title: 'a' }]);
		const seen = watch(() => list.byKey(2)?.get().title);
		await whenFlushed();
		expect(seen).toEqual([undefined]);

		list.upsert({ id: 3, title: 'c' }); // another key: the reader stays put
		await whenFlushed();
		expect(seen).toEqual([undefined]);

		list.upsert({ id: 2, title: 'b' });
		await whenFlushed();
		expect(seen).toEqual([undefined, 'b']);

		list.removeKey(2);
		await whenFlushed();
		expect(seen).toEqual([undefined, 'b', undefined]);

		list.upsert({ id: 2, title: 'again' }); // delete, then add back
		await whenFlushed();
		expect(seen.at(-1)).toBe('again');
	});

	it('does not wake readers of other docs when a doc changes', async () => {
		const list = docs([{ id: 1, title: 'a' }, { id: 2, title: 'b' }]);
		const one = watch(() => list.byKey(1)?.get().title);
		const two = watch(() => list.byKey(2)?.get().title);
		await whenFlushed();
		list.upsert({ id: 1, title: 'A' });
		await whenFlushed();
		expect(one).toEqual(['a', 'A']);
		expect(two).toEqual(['b']);
	});

	it('follows a refetch through set(): the node is kept, the value changes', async () => {
		const list = docs([{ id: 1, title: 'a' }, { id: 2, title: 'b' }]);
		const n2 = list.byKey(2);
		list.set([{ id: 2, title: 'B' }, { id: 1, title: 'a' }]);
		expect(list.byKey(2)).toBe(n2);
		expect(list.byKey(2)!.get().title).toBe('B');
	});

	it('exists only on a keyed list: a type error without a key, a TypeError if forced', () => {
		const list = stateArray([1, 2], state);
		// @ts-expect-error `byKey` is not on a list made without a `key`
		void list.byKey;
		const forced = list as unknown as KeyedStateArray<number>;
		expect(() => forced.byKey(1)).toThrow(TypeError);
		expect(() => forced.upsert(1)).toThrow(TypeError);
		expect(() => forced.removeKey(1)).toThrow(TypeError);
	});

	it('store() gives a keyed list only when a key is passed', () => {
		const keyed = store<Doc[]>([], { depth: 1, key: (d: Doc) => d.id });
		const keyedAll = store<Doc[]>([], { key: (d: Doc) => d.id });
		const plain = store<Doc[]>([], { depth: 1 });
		expect(typeof keyed.byKey).toBe('function');
		expect(typeof keyedAll.byKey).toBe('function');
		// @ts-expect-error no `key` option, no `byKey`
		void plain.byKey;
	});
});

describe('keyed stateArray: upsert and remove', () => {
	it('upsert replaces in place, keeping the node and the order', () => {
		const list = docs([{ id: 1, title: 'a' }, { id: 2, title: 'b' }]);
		const n1 = list[0];
		expect(list.upsert({ id: 1, title: 'A' })).toBe(n1);
		expect(list.peek()).toEqual([{ id: 1, title: 'A' }, { id: 2, title: 'b' }]);
	});

	it('upsert appends a new key and returns its node', () => {
		const list = docs([{ id: 1, title: 'a' }]);
		const n = list.upsert({ id: 2, title: 'b' });
		expect(list[1]).toBe(n);
		expect(list.length.get()).toBe(2);
	});

	it('upsertMany updates and appends in one structural notification', async () => {
		const list = docs([{ id: 1, title: 'a' }]);
		const seen = watch(() => list.get({ structure: true }).length);
		await whenFlushed();
		list.upsertMany([{ id: 1, title: 'A' }, { id: 2, title: 'b' }, { id: 3, title: 'c' }]);
		await whenFlushed();
		expect(seen).toEqual([1, 3]);
		expect(list.peek().map((d) => d.title)).toEqual(['A', 'b', 'c']);
	});

	it('upsertMany with only existing keys does not change the structure', async () => {
		const list = docs([{ id: 1, title: 'a' }]);
		const seen = watch(() => list.get({ structure: true }).length);
		await whenFlushed();
		list.upsertMany([{ id: 1, title: 'A' }]);
		await whenFlushed();
		expect(seen).toEqual([1]);
	});

	it('upsertMany throws on a repeated key and changes nothing', () => {
		const list = docs([{ id: 1, title: 'a' }]);
		expect(() => list.upsertMany([{ id: 1, title: 'x' }, { id: 5, title: 'y' }, { id: 5, title: 'z' }])).toThrow(/duplicate key/);
		expect(list.peek()).toEqual([{ id: 1, title: 'a' }]);
	});

	it('removeKey and removeKeys drop nodes; unknown keys are ignored', () => {
		const list = docs([{ id: 1, title: 'a' }, { id: 2, title: 'b' }, { id: 3, title: 'c' }, { id: 4, title: 'd' }]);
		expect(list.removeKey(9)).toBe(false);
		expect(list.removeKey(2)).toBe(true);
		expect(list.removeKeys([4, 1, 9])).toBe(2);
		expect(list.peek()).toEqual([{ id: 3, title: 'c' }]);
		expect(list.hasKey(2)).toBe(false);
	});

	it('keeps a keyed object-item list working with store()', () => {
		const list = store<Doc[]>([{ id: 1, title: 'a' }], { depth: 1, key: (d: Doc) => d.id });
		list.upsert({ id: 2, title: 'b' });
		list.upsert({ id: 1, title: 'A' });
		expect(list.peek()).toEqual([{ id: 1, title: 'A' }, { id: 2, title: 'b' }]);
		expect(list.byKey(2)?.get()).toEqual({ id: 2, title: 'b' });
	});
});

describe('keyed stateArray: rendering with map()', () => {
	const row = (d: unknown) => t`<li>${(d as { title: never }).title}</li>`;
	const texts = (c: Element) => [...c.querySelectorAll('li')].map((li) => li.textContent);

	it('shows upserts and removals and keeps the other rows\' DOM', async () => {
		const c = document.createElement('div');
		const list = rows([{ id: 1, title: 'a' }, { id: 2, title: 'b' }, { id: 3, title: 'c' }]);
		render(t`<ul>${map(list, row)}</ul>`, c);
		const [li1, , li3] = [...c.querySelectorAll('li')];
		list.removeKeys([2, 9]);
		list.upsertMany([{ id: 4, title: 'd' }]);
		await whenFlushed();
		const after = [...c.querySelectorAll('li')];
		expect(after.slice(0, 2)).toEqual([li1, li3]);
		expect(texts(c)).toEqual(['a', 'c', 'd']);
	});

	it('removeKeys of several rows is one remove per row, in the right places', async () => {
		const c = document.createElement('div');
		const list = rows([1, 2, 3, 4, 5].map((id) => ({ id, title: String(id) })));
		render(t`<ul>${map(list, row)}</ul>`, c);
		list.removeKeys([1, 3, 5]);
		await whenFlushed();
		expect(texts(c)).toEqual(['2', '4']);
	});
});
