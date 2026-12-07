import { describe, expect, it, vi } from 'vitest';
import { effect } from '@std-ui/core';
import { flushEffects as whenFlushed } from '../../../../../core/src/reactive/effect/test-helpers.js';
import { store } from '../main.js';

function watch<R>(read: () => R): R[] {
	const seen: R[] = [];
	effect(() => void seen.push(read()));
	return seen;
}

type Tags = Record<string, { color: string }>;

describe('stateObject.at(key)', () => {
	it('returns the member node, or undefined for an absent key', () => {
		const tags = store<Tags>({ a: { color: 'red' } }, { depth: 1 });
		expect(tags.at('a')).toBe(tags._.a);
		expect(tags.at('zzz')).toBeUndefined();
	});

	it('re-runs a reader only when its own key appears or is deleted', async () => {
		const tags = store<Tags>({ a: { color: 'red' } }, { depth: 1 });
		const seen = watch(() => tags.at('b')?.get().color);
		await whenFlushed();
		tags.set({ c: { color: 'blue' } }); // another key
		await whenFlushed();
		expect(seen).toEqual([undefined]);
		tags.set({ b: { color: 'green' } });
		await whenFlushed();
		expect(seen).toEqual([undefined, 'green']);
		tags.delete('b');
		await whenFlushed();
		expect(seen).toEqual([undefined, 'green', undefined]);
	});

	it('does not wake a reader of one member when a sibling is replaced', async () => {
		const tags = store<Tags>({ a: { color: 'red' }, b: { color: 'blue' } }, { depth: 1 });
		const a = watch(() => tags.at('a')?.get().color);
		const b = watch(() => tags.at('b')?.get().color);
		await whenFlushed();
		tags.set({ a: { color: 'pink' } });
		await whenFlushed();
		expect(a).toEqual(['red', 'pink']);
		expect(b).toEqual(['blue']);
	});

	it('reads as absent while the object is cleared, and again once restored', async () => {
		const tags = store<Tags>({ a: { color: 'red' } }, { depth: 1 });
		const seen = watch(() => tags.at('a')?.get().color);
		await whenFlushed();
		tags.set(undefined as never);
		await whenFlushed();
		expect(seen).toEqual(['red', undefined]);
		tags.set({ a: { color: 'blue' } });
		await whenFlushed();
		expect(seen.at(-1)).toBe('blue');
	});

	it('reaches a member whose name collides with the API', () => {
		const odd = store<Record<string, { n: number }>>({ set: { n: 1 }, at: { n: 2 }, get: { n: 3 } }, { depth: 1 });
		expect(odd.at('set')?.get().n).toBe(1);
		expect(odd.at('at')?.get().n).toBe(2);
		expect(odd.at('get')?.get().n).toBe(3);
		expect(odd._.at.get().n).toBe(2);
	});

	it('is typed through features such as check', () => {
		const tags = store<Tags>({ a: { color: 'red' } }, { depth: 1 });
		expect(tags.at('a')?.peek()).toEqual({ color: 'red' });
	});
});


describe('members named like the API (DEV warning)', () => {
	it('warns once, when obj.name is read and gives the API; unread or escaped members stay quiet', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
		const o = store<Record<string, number>>({ zzcheck: 1, changes: 2, peek: 3 }, { depth: 1 });
		o.set({ zzwith: 3 }); // adding is quiet
		expect(o._.changes?.peek()).toBe(2); // escapes are quiet
		expect(o.at('changes')?.peek()).toBe(2);
		expect(warn).not.toHaveBeenCalled();
		void o.changes;
		void o.changes;
		void o.get; // an API name without a member of that name is quiet
		const names = warn.mock.calls.map((c) => String(c[0]));
		warn.mockRestore();
		expect(names.filter((m) => m.includes("'changes'"))).toHaveLength(1);
		expect(names).toHaveLength(1);
	});
});