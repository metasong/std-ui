import { describe, expect, it } from 'vitest';
import { map, render, state, t } from '@std-ui/core';
import { flushEffects as whenFlushed } from '../../../../../core/src/reactive/effect/test-helpers.js';
import type { ItemNode as ItemNodeLike } from '../node.js';
import { stateArray } from './main.js';
import { store } from '../main.js';

interface Todo {
	id: number;
	text: string;
}

const make = (list: Todo[]) =>
	stateArray(list, (v: Todo) => store(v) as unknown as ItemNodeLike<Todo>, { key: (v) => v.id });

describe('stateArray with a key', () => {
	it('keeps a node when the same key comes back in another order', () => {
		const list = make([{ id: 1, text: 'a' }, { id: 2, text: 'b' }]);
		const [n1, n2] = [list[0], list[1]];
		list.set([{ id: 2, text: 'b' }, { id: 1, text: 'a' }]);
		expect(list[0]).toBe(n2);
		expect(list[1]).toBe(n1);
		expect(list.peek().map((x) => x.id)).toEqual([2, 1]);
	});

	it('writes the new value into the kept node', () => {
		const list = make([{ id: 1, text: 'a' }]);
		const n = list[0];
		list.set([{ id: 1, text: 'A' }]);
		expect(list[0]).toBe(n);
		expect(list.peek()).toEqual([{ id: 1, text: 'A' }]);
	});

	it('creates nodes for new keys and drops missing ones', () => {
		const list = make([{ id: 1, text: 'a' }, { id: 2, text: 'b' }]);
		const n2 = list[1];
		list.set([{ id: 2, text: 'b' }, { id: 3, text: 'c' }]);
		expect(list.length.get()).toBe(2);
		expect(list[0]).toBe(n2);
		expect(list.peek().map((x) => x.id)).toEqual([2, 3]);
	});

	it('throws on a duplicate key in set, push, unshift and splice', () => {
		const list = make([{ id: 1, text: 'a' }]);
		expect(() => list.set([{ id: 5, text: 'x' }, { id: 5, text: 'y' }])).toThrow(/duplicate key/);
		expect(() => list.push({ id: 1, text: 'dup' })).toThrow(/duplicate key/);
		expect(() => list.unshift({ id: 1, text: 'dup' })).toThrow(/duplicate key/);
		expect(() => list.splice(1, 0, { id: 1, text: 'dup' })).toThrow(/duplicate key/);
		expect(list.peek()).toEqual([{ id: 1, text: 'a' }]);
	});

	it('allows reusing a key that splice removes', () => {
		const list = make([{ id: 1, text: 'a' }, { id: 2, text: 'b' }]);
		list.splice(0, 1, { id: 1, text: 'again' });
		expect(list.peek()).toEqual([{ id: 1, text: 'again' }, { id: 2, text: 'b' }]);
	});

	it('still reuses nodes by index without a key', () => {
		const list = stateArray([1, 2], state);
		const n0 = list[0];
		list.set([2, 1]);
		expect(list[0]).toBe(n0);
		expect(list.peek()).toEqual([2, 1]);
	});
});

describe('map() over a keyed stateArray', () => {
	it('keeps each row\'s DOM across a refetch in another order', async () => {
		const c = document.createElement('div');
		const list = make([{ id: 1, text: 'a' }, { id: 2, text: 'b' }]);
		render(t`<ul>${map(list, (todo) => t`<li>${(todo as unknown as { text: never }).text}</li>`)}</ul>`, c);
		const [li1, li2] = [...c.querySelectorAll('li')];
		list.set([{ id: 2, text: 'B' }, { id: 1, text: 'a' }]);
		await whenFlushed();
		const after = [...c.querySelectorAll('li')];
		expect(after).toEqual([li2, li1]);
		expect(after.map((li) => li.textContent)).toEqual(['B', 'a']);
	});

	it('follows push, remove and clear', async () => {
		const c = document.createElement('div');
		const list = make([{ id: 1, text: 'a' }]);
		render(t`<ul>${map(list, (todo) => t`<li>${(todo as unknown as { text: never }).text}</li>`)}</ul>`, c);
		list.push({ id: 2, text: 'b' });
		await whenFlushed();
		expect(c.querySelectorAll('li').length).toBe(2);
		list.remove(0);
		await whenFlushed();
		expect([...c.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['b']);
		list.clear();
		await whenFlushed();
		expect(c.querySelectorAll('li').length).toBe(0);
	});
});

describe('stateArray filter() and toSorted()', () => {
	const row = (todo: unknown) => t`<li>${(todo as { text: never }).text}</li>`;
	const texts = (c: Element) => [...c.querySelectorAll('li')].map((li) => li.textContent);

	it('keeps rows keyed while a filter changes, and follows a signal the predicate reads', async () => {
		const c = document.createElement('div');
		const list = make([{ id: 1, text: 'a' }, { id: 2, text: 'b' }, { id: 3, text: 'c' }]);
		const hidden = state(0);
		const visible = list.filter((todo) => todo.id !== hidden.get());
		render(t`<ul>${map(visible, row)}</ul>`, c);
		const [liA, , liC] = [...c.querySelectorAll('li')];
		hidden.set(2);
		await whenFlushed();
		expect([...c.querySelectorAll('li')]).toEqual([liA, liC]);
		hidden.set(0);
		await whenFlushed();
		expect(texts(c)).toEqual(['a', 'b', 'c']);
	});

	it('re-evaluates the predicate when an item changes, and counts the view', async () => {
		const list = make([{ id: 1, text: 'a' }, { id: 2, text: 'b' }]);
		const longText = list.filter((todo) => todo.text.length > 1);
		expect(longText.length.get()).toBe(0);
		list[0]!.set({ id: 1, text: 'long' });
		expect(longText.length.get()).toBe(1);
		list.push({ id: 3, text: 'longer' });
		expect(longText.length.get()).toBe(2);
	});

	it('sorts a view without reordering the array, and chains', async () => {
		const c = document.createElement('div');
		const list = make([{ id: 1, text: 'c' }, { id: 2, text: 'a' }, { id: 3, text: 'b' }]);
		const view = list.toSorted((x, y) => x.text.localeCompare(y.text)).filter((todo) => todo.id !== 3);
		render(t`<ul>${map(view, row)}</ul>`, c);
		expect(texts(c)).toEqual(['a', 'c']);
		expect(list.peek().map((x) => x.text)).toEqual(['c', 'a', 'b']);
	});

	it('map() is a derived array of one computed leaf per item, kept across reorders', () => {
		const list = make([{ id: 1, text: 'a' }, { id: 2, text: 'b' }]);
		const names = list.map((todo) => todo.text.toUpperCase());
		expect(names.get({ depth: 'all' })).toEqual(['A', 'B']);
		const leafA = names[0];
		list.push({ id: 3, text: 'c' });
		expect(names.get({ depth: 'all' })).toEqual(['A', 'B', 'C']);
		list[0]!.set({ id: 1, text: 'z' });
		expect(names.get({ depth: 'all' })).toEqual(['Z', 'B', 'C']);
		list.set([{ id: 3, text: 'c' }, { id: 1, text: 'z' }, { id: 2, text: 'b' }]);
		expect(names.get({ depth: 'all' })).toEqual(['C', 'Z', 'B']);
		expect(names[1]).toBe(leafA);
	});

	it('a derived array has the read API and chains', () => {
		const list = make([{ id: 1, text: 'a' }, { id: 2, text: 'b' }, { id: 3, text: 'c' }]);
		const view = list.filter((todo) => todo.id > 1);
		expect(view.length.get()).toBe(2);
		expect(view.peek().map((x) => x.text)).toEqual(['b', 'c']);
		expect(view.at(-1)).toBe(list[2]);
		expect(view[0]).toBe(list[1]);
		expect(view.filter((todo) => todo.id > 2).map((todo) => todo.text).get({ depth: 'all' })).toEqual(['c']);
	});

	it('map() renders a mapped array keyed, and a leaf follows its item', async () => {
		const c = document.createElement('div');
		const list = make([{ id: 1, text: 'a' }, { id: 2, text: 'b' }]);
		const labels = list.map((todo) => todo.text.toUpperCase());
		render(t`<ul>${map(labels, (label) => t`<li>${label}</li>`)}</ul>`, c);
		const [liA, liB] = [...c.querySelectorAll('li')];
		list.set([{ id: 2, text: 'b' }, { id: 1, text: 'A2' }]);
		await whenFlushed();
		expect([...c.querySelectorAll('li')]).toEqual([liB, liA]);
		expect([...c.querySelectorAll('li')].map((li) => li.textContent)).toEqual(['B', 'A2']);
	});
});