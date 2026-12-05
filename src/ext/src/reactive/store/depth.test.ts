import { describe, expect, it } from 'vitest';
import { effect, map, render, ROWS, t } from '@std-ui/core';
import { flushEffects } from '../../../../core/src/reactive/effect/test-helpers.js';
import { changes } from '../features/changes/index.js';
import { store } from './main.js';

const data = () => ({ id: 1, user: { name: 'Ada', tags: ['a'] } });

/** Runs of an effect that calls `read`, after `act` ran once the effect had settled. */
async function runsOf(read: () => unknown, act: () => void): Promise<number> {
	let runs = 0;
	effect(() => void (read(), runs++));
	await flushEffects();
	act();
	await flushEffects();
	return runs;
}

describe('store depth: 0', () => {
	it('builds one leaf for an object, holding the value as-is', () => {
		const input = data();
		const s = store(input, { depth: 0 });
		expect(s.peek()).toBe(input);
		expect((s as unknown as Record<string, unknown>).user).toBeUndefined(); // no members
		expect(s.get({ depth: 'all' })).toBe(input);
	});

	it('builds one leaf for an array too', () => {
		const input = [1, 2];
		const s = store(input, { depth: 0 });
		expect(s.peek()).toBe(input);
		expect(typeof (s as unknown as Record<string, unknown>).push).toBe('undefined');
	});

	it('only a whole replacement notifies', async () => {
		const s = store(data(), { depth: 0 });
		const seen: unknown[] = [];
		effect(() => void seen.push(s.get().id));
		await flushEffects();
		s.set({ ...data(), id: 2 });
		await flushEffects();
		expect(seen).toEqual([1, 2]);
	});

	it('forwards `equals` to the leaf', async () => {
		const s = store(data(), { depth: 0, equals: (a: { id: number }, b: { id: number }) => a.id === b.id });
		let runs = 0;
		effect(() => void (s.get(), runs++));
		await flushEffects();
		s.set({ ...data(), user: { name: 'Bob', tags: [] } }); // same id -> not a change
		await flushEffects();
		expect(runs).toBe(1);
	});

	it('any read options are the same read as get()', () => {
		const s = store(data(), { depth: 0 });
		expect(s.get({ structure: true })).toBe(s.get());
		expect(s.get({ depth: 'all' })).toBe(s.get());
	});

	it('still adopts an existing node', () => {
		const node = store({ x: 1 });
		expect(store(node, { depth: 0 })).toBe(node);
	});
});

describe('store depth: 1', () => {
	it('builds a container whose members are leaves holding raw values', () => {
		const input = data();
		const tree = store(input, { depth: 1 });
		expect(tree.id.get()).toBe(1);
		expect(tree.user.get()).toBe(input.user); // raw reference, not walked
		expect((tree.user as unknown as Record<string, unknown>).tags).toBeUndefined(); // no sub-members
		expect(tree.get({ depth: 'all' })).toEqual(data());
	});

	it('only replacing a member notifies, not mutating the raw value', async () => {
		const tree = store(data(), { depth: 1 });
		const seen: unknown[] = [];
		effect(() => void seen.push(tree.get({ depth: 'all' }).user.name));
		await flushEffects();
		tree.user.set({ name: 'Bob', tags: [] });
		await flushEffects();
		expect(seen).toEqual(['Ada', 'Bob']);
		tree.user.get().name = 'Zed'; // in-place mutation of the raw value: no signal
		await flushEffects();
		expect(seen).toEqual(['Ada', 'Bob']);
	});

	it("a read of 'all' is the same read as depth 1: both re-run on member replacement and on structure changes", async () => {
		const tree = store<Record<string, unknown>>({ a: 1 }, { depth: 1 } as never);
		const viaLevel: unknown[] = [];
		const viaAll: unknown[] = [];
		effect(() => void viaLevel.push({ ...tree.get({ depth: 1 }) }));
		effect(() => void viaAll.push({ ...tree.get({ depth: 'all' }) }));
		await flushEffects();
		(tree.a as unknown as { set(v: unknown): void }).set(3); // member replacement
		tree.set({ b: 1 }); // structure change
		await flushEffects();
		expect(viaLevel).toEqual(viaAll);
		expect(viaAll.length).toBeGreaterThan(1);
		expect(viaAll.at(-1)).toEqual({ a: 3, b: 1 });
	});

	it('arrays: depth 1 and every level read the same value', () => {
		const list = store([1, 2], { depth: 1 });
		expect(list.get({ depth: 1 })).toEqual(list.get({ depth: 'all' }));
	});

	it('set(partial) patches members and a new key becomes a leaf', () => {
		const tree = store<Record<string, unknown>>({ a: 1 }, { depth: 1 } as never);
		tree.set({ a: 2, b: { flag: true } });
		expect(tree.peek()).toEqual({ a: 2, b: { flag: true } });
		expect((tree.b as unknown as Record<string, unknown>).flag).toBeUndefined(); // `b` is a leaf, `flag` is not a member
		expect(tree.delete('b')).toBe(true);
	});

	it('arrays hold leaf items, including pushed ones', () => {
		const list = store([{ n: 1 }], { depth: 1 });
		list.push({ n: 2 });
		expect(list.get({ depth: 'all' })).toEqual([{ n: 1 }, { n: 2 }]);
		const first = list.at(0)!;
		expect((first as unknown as Record<string, unknown>).n).toBeUndefined(); // item is a leaf
		first.set({ n: 9 });
		expect(list.peek()).toEqual([{ n: 9 }, { n: 2 }]);
	});

	it('forwards `equals` to the member leaves', () => {
		const tree = store({ p: { x: 1 } }, { depth: 1, equals: (a, b) => JSON.stringify(a) === JSON.stringify(b) });
		let runs = 0;
		effect(() => void (tree.p.get(), runs++));
		tree.p.set({ x: 1 }); // structurally equal -> no change
		expect(runs).toBe(1);
	});

	it('does not walk raw members, so a cycle inside one is not rejected', () => {
		const a: Record<string, unknown> = {};
		a.self = a;
		expect(() => store({ a }, { depth: 1 })).not.toThrow();
		expect(() => store(a, { depth: 0 })).not.toThrow();
		expect(() => store({ a })).toThrow(TypeError); // every level still rejects
	});
});

describe('store depth: 2', () => {
	it('builds nodes two levels down; a container below that is one leaf', () => {
		const tree = store({ user: { name: 'Ada', address: { city: 'Rome' } } }, { depth: 2 });
		expect(tree.user.name.get()).toBe('Ada');
		expect(tree.user.address.get()).toEqual({ city: 'Rome' }); // level 2 container: one leaf
		expect((tree.user.address as unknown as Record<string, unknown>).city).toBeUndefined();
	});
});

describe('store depth: 0 with structure', () => {
	it('a list holds bare values: at(i) and [i] are the values', () => {
		const ids = store([1, 2, 3], { depth: 0, structure: true });
		expect(ids.get({ structure: true })).toEqual([1, 2, 3]);
		expect(ids.at(0)).toBe(1);
		expect(ids[1]).toBe(2);
		expect(ids.at(-1)).toBe(3);
		expect(ids.peek()).toEqual([1, 2, 3]);
	});

	it('every list edit notifies a structure read; only set() notifies get()', async () => {
		const ids = store([1, 2], { depth: 0, structure: true });
		expect(await runsOf(() => ids.get({ structure: true }), () => ids.push(3))).toBe(2);
		expect(ids.peek()).toEqual([1, 2, 3]);
		const other = store([1, 2], { depth: 0, structure: true });
		expect(await runsOf(() => other.get({ structure: true }), () => other.set([1, 9]))).toBe(2);
		const rows = store([1, 2], { depth: 0, structure: true });
		expect(await runsOf(() => rows.get({ depth: 'all' }), () => rows.splice(0, 1, 7))).toBe(2);
		const plain = store([1, 2], { depth: 0, structure: true });
		expect(await runsOf(() => plain.get(), () => plain.push(3))).toBe(1);
		const replaced = store([1, 2], { depth: 0, structure: true });
		expect(await runsOf(() => replaced.get(), () => replaced.set([5]))).toBe(2);
	});

	it('at(i) re-runs only when the value at i changes', async () => {
		const ids = store([1, 2], { depth: 0, structure: true });
		expect(await runsOf(() => ids.at(0), () => ids.push(3))).toBe(1);
		const same = store([1, 2], { depth: 0, structure: true });
		expect(await runsOf(() => same.at(0), () => same.splice(0, 1, 9))).toBe(2);
	});

	it('mutators edit the list and report like an array', () => {
		const ids = store([1, 2, 3, 4], { depth: 0, structure: true });
		expect(ids.pop()).toBe(4);
		expect(ids.shift()).toBe(1);
		expect(ids.unshift(0)).toBe(3);
		expect(ids.remove(1)).toBe(true);
		expect(ids.remove(9)).toBe(false);
		expect(ids.splice(0, 1)).toEqual([0]);
		expect(ids.move(0, 0)).toBe(true);
		expect(ids.move(5, 0)).toBe(false);
		expect(ids.peek()).toEqual([3]);
		ids.update((v) => [...v, 4]);
		ids.clear();
		expect(ids.peek()).toEqual([]);
		expect(ids.length.get()).toBe(0);
	});

	it('refuses a node as a member', () => {
		const leaf = store(1);
		expect(() => store([leaf], { depth: 0, structure: true })).toThrow(TypeError);
		expect(() => store([1], { depth: 0, structure: true }).push(leaf as never)).toThrow(TypeError);
	});

	it('an object holds bare members, and set() / delete() notify', async () => {
		const tree = store({ a: 1, b: { c: 2 } }, { depth: 0, structure: true });
		expect(tree.a).toBe(1);
		expect(tree.b).toEqual({ c: 2 }); // raw, not walked
		expect(await runsOf(() => tree.get({ structure: true }), () => tree.set({ a: 5 }))).toBe(2);
		expect(tree.peek()).toEqual({ a: 5, b: { c: 2 } });
		expect(await runsOf(() => tree.get({ structure: true }), () => tree.delete('a'))).toBe(2);
		expect(tree.peek()).toEqual({ b: { c: 2 } });
		expect('a' in tree).toBe(false);
	});

	it('depth 1 also makes the containers one level down nodes, with bare members', async () => {
		const tree = store({ title: 'T', rows: [{ id: 1 }] }, { depth: 1, structure: true });
		expect(tree.title.get()).toBe('T'); // a leaf at the last level is a node
		expect(tree.rows.at(0)).toEqual({ id: 1 }); // the list is a node; its items are bare
		expect(await runsOf(() => tree.get({ depth: 1, structure: true }), () => tree.rows.push({ id: 2 }))).toBe(2);
		expect(await runsOf(() => tree.get({ depth: 1 }), () => tree.rows.push({ id: 3 }))).toBe(1);
	});

	it('changes() tracks and resets a bare list and a bare object', () => {
		const ids = changes(store([1, 2], { depth: 0, structure: true }));
		ids.push(3);
		expect(ids.changes.dirty.get()).toBe(true);
		ids.changes.reset();
		expect(ids.peek()).toEqual([1, 2]);
		expect(ids.changes.dirty.get()).toBe(false);

		const tree = changes(store({ a: 1 }, { depth: 0, structure: true }));
		tree.set({ a: 2, b: 3 } as never);
		expect(tree.changes.dirty.get()).toBe(true);
		tree.changes.reset();
		expect(tree.peek()).toEqual({ a: 1 });
	});

	it('map() follows a bare list by position, running the row only for the slots an edit changes', async () => {
		const host = document.createElement('div');
		const ids = store([1, 2, 3], { depth: 0, structure: true });
		const runs: string[] = [];
		render(t`<ul>${map(ids, (x, i) => (runs.push(`${i}:${x}`), t`<li>${x}</li>`))}</ul>`, host);
		const texts = () => [...host.querySelectorAll('li')].map((li) => li.textContent);
		expect(texts()).toEqual(['1', '2', '3']);
		runs.length = 0;
		ids.push(4);
		await flushEffects();
		expect(texts()).toEqual(['1', '2', '3', '4']);
		expect(runs).toEqual(['3:4']);
		runs.length = 0;
		ids.splice(1, 1, 9); // replace: one slot
		await flushEffects();
		expect(texts()).toEqual(['1', '9', '3', '4']);
		expect(runs).toEqual(['1:9']);
		runs.length = 0;
		ids.unshift(0); // shifts every slot
		await flushEffects();
		expect(texts()).toEqual(['0', '1', '9', '3', '4']);
		expect(runs).toHaveLength(5);
		runs.length = 0;
		ids.set([7, 8]); // a reset runs every row
		await flushEffects();
		expect(texts()).toEqual(['7', '8']);
		expect(runs).toEqual(['0:7', '1:8']);
	});

	describe('with a key', () => {
		type P = { id: number; name: string };
		const people = (): P[] => [
			{ id: 1, name: 'A' },
			{ id: 2, name: 'B' },
			{ id: 3, name: 'C' },
		];
		const keyed = () => store(people(), { depth: 0, structure: true, key: (p: P) => p.id });
		const mount = (list: ReturnType<typeof keyed>, runs: string[] = []) => {
			const host = document.createElement('div');
			render(t`<ul>${map(list as never, (p: P) => (runs.push(p.name), t`<li>${p.name}</li>`))}</ul>`, host);
			return { host, texts: () => [...host.querySelectorAll('li')].map((li) => li.textContent) };
		};

		it('rejects a duplicate key, a non-object item and a node, leaving the list untouched', () => {
			const list = keyed();
			expect(() => list.push({ id: 1, name: 'dup' })).toThrow(TypeError);
			expect(() => list.set([...people(), { id: 1, name: 'dup' }])).toThrow(TypeError);
			expect(() => list.splice(0, 1, { id: 2, name: 'dup' })).toThrow(TypeError);
			expect(() => list.push(1 as never)).toThrow(TypeError);
			expect(() => store([1], { depth: 0, structure: true, key: (n: number) => n })).toThrow(TypeError);
			expect(list.peek()).toEqual(people());
			list.splice(0, 1, { id: 1, name: 'same key as the removed one' }); // its own key is free again
			expect(list.at(0)!.name).toBe('same key as the removed one');
		});

		it('map keys rows by item object: a reorder moves rows, row() runs once per object', async () => {
			const list = keyed();
			const runs: string[] = [];
			const { host, texts } = mount(list, runs);
			expect(texts()).toEqual(['A', 'B', 'C']);
			const first = host.querySelector('li');
			list.move(0, 2);
			await flushEffects();
			expect(texts()).toEqual(['B', 'C', 'A']);
			expect(host.querySelectorAll('li')[2]).toBe(first); // moved, not rebuilt
			list.push({ id: 4, name: 'D' });
			list.remove(0);
			await flushEffects();
			expect(texts()).toEqual(['C', 'A', 'D']);
			expect(runs).toEqual(['A', 'B', 'C', 'D']); // one run per object
		});

		it('a replaced item is a new row, so it never shows stale content', async () => {
			const list = keyed();
			const { texts } = mount(list);
			list.splice(1, 1, { id: 2, name: 'B2' });
			await flushEffects();
			expect(texts()).toEqual(['A', 'B2', 'C']);
			list.set([{ id: 9, name: 'Z' }, ...people().slice(0, 1)]);
			await flushEffects();
			expect(texts()).toEqual(['Z', 'A']);
			list.clear();
			await flushEffects();
			expect(texts()).toEqual([]);
		});

		it('without a key the list is not a row source', () => {
			expect(ROWS in store(people(), { depth: 0, structure: true })).toBe(false);
			expect(ROWS in keyed()).toBe(true);
		});
	});

	it('has no cycle check below the last level', () => {
		const a: Record<string, unknown> = {};
		a.self = a;
		expect(() => store(a, { depth: 0, structure: true })).not.toThrow();
	});
});

describe('store depth: composing shallow nodes into a deep tree', () => {
	it('an adopted shallow node keeps its depth inside a deep parent', () => {
		const big = store({ rows: [{ id: 1 }, { id: 2 }] }, { depth: 1 });
		const page = store({ title: 'T', big });
		expect(page.big).toBe(big);
		expect(page.big.rows.get()).toEqual([{ id: 1 }, { id: 2 }]); // raw array, one leaf
		expect((page.big.rows as unknown as Record<string, unknown>).push).toBeUndefined();
		expect(page.get({ depth: 'all' })).toEqual({ title: 'T', big: { rows: [{ id: 1 }, { id: 2 }] } });
	});

	it('replacing the shallow member notifies the deep parent', async () => {
		const big = store({ rows: [1] }, { depth: 1 });
		const page = store({ big });
		const seen: unknown[] = [];
		effect(() => void seen.push(page.get({ depth: 'all' }).big.rows.length));
		await flushEffects();
		big.rows.set([1, 2]);
		await flushEffects();
		expect(seen).toEqual([1, 2]);
	});

	it('a shallow parent adopts an existing node as a member', () => {
		const inner = store({ x: 1 });
		const parent = store({ inner, n: 0 }, { depth: 1 });
		expect(parent.inner).toBe(inner);
		inner.x.set(5);
		expect(parent.get({ depth: 'all' })).toEqual({ inner: { x: 5 }, n: 0 });
	});

	it('a shallow parent tracks inside an adopted deep node', async () => {
		const inner = store({ x: 1 });
		const parent = store({ inner }, { depth: 1 });
		const seen: unknown[] = [];
		effect(() => void seen.push(parent.get({ depth: 'all' }).inner));
		await flushEffects();
		inner.x.set(5); // the adopted node is deep, so its changes reach the parent
		await flushEffects();
		expect(seen).toEqual([{ x: 1 }, { x: 5 }]);
	});

	it('a shallow array tracks inside adopted deep items', async () => {
		const item = store({ n: 1 });
		const list = store([item], { depth: 1 });
		let runs = 0;
		effect(() => void (list.get({ depth: 'all' }), runs++));
		await flushEffects();
		item.n.set(2);
		await flushEffects();
		expect(runs).toBe(2);
	});

	it('but a raw object member of the shallow parent is not walked', async () => {
		const parent = store({ raw: { x: 1 } }, { depth: 1 });
		let runs = 0;
		effect(() => void (parent.get({ depth: 'all' }), runs++));
		await flushEffects();
		parent.raw.get().x = 2; // in-place mutation of a raw member: no signal
		await flushEffects();
		expect(runs).toBe(1);
	});

	it('a deep parent still tracks through the same adopted node', async () => {
		const inner = store({ x: 1 });
		const parent = store({ inner });
		let runs = 0;
		effect(() => void (parent.get({ depth: 'all' }), runs++));
		await flushEffects();
		inner.x.set(5);
		await flushEffects();
		expect(runs).toBe(2);
	});

	it("default depth is 'all'", () => {
		const tree = store(data());
		expect(tree.user.name.get()).toBe('Ada');
		expect(tree.user.tags.get({ depth: 'all' })).toEqual(['a']);
	});
});

describe('get(options) on a container', () => {
	const make = () => store({ a: 1, b: { c: 2 } });

	it('get() tracks replacement only: neither a leaf write, a key change nor a nested write re-runs it', async () => {
		const t = make();
		expect(await runsOf(() => t.get(), () => t.a.set(2))).toBe(1);
		const u = make();
		expect(await runsOf(() => u.get(), () => u.set({ extra: 1 } as never))).toBe(2); // adds a key: swaps the member record
		const v = make();
		expect(await runsOf(() => v.get(), () => v.delete('a'))).toBe(1);
	});

	it('structure also tracks keys, but no member value', async () => {
		const t = make();
		expect(await runsOf(() => t.get({ structure: true }), () => t.delete('a'))).toBe(2);
		const u = make();
		expect(await runsOf(() => u.get({ structure: true }), () => u.a.set(5))).toBe(1);
	});

	it('depth 1 tracks leaf values but not what is inside an object member', async () => {
		const t = make();
		expect(await runsOf(() => t.get({ depth: 1 }), () => t.a.set(5))).toBe(2);
		const u = make();
		expect(await runsOf(() => u.get({ depth: 1 }), () => u.b.c.set(5))).toBe(1);
		const v = make();
		expect(await runsOf(() => v.get({ depth: 1 }), () => v.b.set({ d: 1 } as never))).toBe(1);
	});

	it('depth 1 with structure also tracks which members the object members have', async () => {
		const t = make();
		expect(await runsOf(() => t.get({ depth: 1, structure: true }), () => t.b.set({ d: 1 } as never))).toBe(2);
		const u = make();
		expect(await runsOf(() => u.get({ depth: 1, structure: true }), () => u.b.c.set(5))).toBe(1);
		const v = make();
		expect(await runsOf(() => v.get({ depth: 1, structure: true }), () => v.a.set(5))).toBe(2);
	});

	it('depth 2 tracks values of the object members; with structure, one more level of keys', async () => {
		const tree = () => store({ a: { b: { c: 1 } } });
		const t = tree();
		expect(await runsOf(() => t.get({ depth: 2 }), () => t.a.b.c.set(2))).toBe(1);
		const u = tree();
		expect(await runsOf(() => u.get({ depth: 2, structure: true }), () => u.a.b.set({ d: 1 } as never))).toBe(2);
	});

	it("'all' tracks every level", async () => {
		const t = make();
		expect(await runsOf(() => t.get({ depth: 'all' }), () => t.b.c.set(5))).toBe(2);
	});

	it('returns the same plain value at every depth', () => {
		const t = make();
		const all = t.get({ depth: 'all' });
		expect(t.get()).toEqual(all);
		expect(t.get({ structure: true })).toEqual(all);
		expect(t.get({ depth: 1 })).toEqual(all);
		expect(t.get({ depth: 2, structure: true })).toEqual(all);
	});

	it('throws on options that are not DepthOptions', () => {
		const t = make();
		expect(() => t.get(1 as never)).toThrow(TypeError); // e.g. `items.map(node.get)` passes an index
		expect(() => t.get(null as never)).toThrow(TypeError);
		expect(() => t.get({ depth: -1 })).toThrow(TypeError);
		expect(() => t.get({ depth: 1.5 })).toThrow(TypeError);
		expect(() => t.get({ depth: 'deep' as never })).toThrow(TypeError);
		expect(() => store({ a: 1 }, { depth: -1 })).toThrow(TypeError);
	});
});
