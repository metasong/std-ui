import { describe, expect, it } from 'vitest';
import { map, render, t } from '@std-ui/core';
import { flushEffects as whenFlushed } from '../../../../../core/src/reactive/effect/test-helpers.js';
import { store } from '../main.js';

interface TabDef { id: number; title: string }

const box = () => document.createElement('div');
const texts = (c: Element) => [...c.querySelectorAll('li')].map((li) => li.textContent);

describe('store(list, { depth: 0, structure: true }) with map()', () => {
	it('without key: follows edits by position', async () => {
		const c = box();
		const tabs = store<TabDef[]>([{ id: 1, title: 'a' }], { depth: 0, structure: true });
		render(t`<ul>${map(tabs, (tab) => t`<li>${tab.title}</li>`)}</ul>`, c);
		tabs.push({ id: 2, title: 'b' });
		await whenFlushed();
		expect(texts(c)).toEqual(['a', 'b']);
		tabs.splice(0, 1, { id: 3, title: 'x' });
		await whenFlushed();
		expect(texts(c)).toEqual(['x', 'b']);
	});

	it('with key: rows keep their DOM across a move', async () => {
		const c = box();
		const a = { id: 1, title: 'a' };
		const b = { id: 2, title: 'b' };
		const tabs = store<TabDef[]>([a, b], { depth: 0, structure: true, key: (tab: TabDef) => tab.id });
		render(t`<ul>${map(tabs, (tab) => t`<li>${tab.title}</li>`)}</ul>`, c);
		const [liA] = c.querySelectorAll('li');
		tabs.move(0, 1);
		await whenFlushed();
		expect(texts(c)).toEqual(['b', 'a']);
		expect(c.querySelectorAll('li')[1]).toBe(liA);
	});

	it('with key: set() keeps the DOM of the same object, rebuilds a new object with the same key', async () => {
		const c = box();
		const a = { id: 1, title: 'a' };
		const b = { id: 2, title: 'b' };
		const tabs = store<TabDef[]>([a, b], { depth: 0, structure: true, key: (tab: TabDef) => tab.id });
		render(t`<ul>${map(tabs, (tab) => t`<li>${tab.title}</li>`)}</ul>`, c);
		const [liA, liB] = c.querySelectorAll('li');
		tabs.set([b, a]);
		await whenFlushed();
		expect(c.querySelectorAll('li')[0]).toBe(liB);
		expect(c.querySelectorAll('li')[1]).toBe(liA);
		tabs.set([b, { id: 1, title: 'a2' }]);
		await whenFlushed();
		expect(texts(c)).toEqual(['b', 'a2']);
		expect(c.querySelectorAll('li')[1]).not.toBe(liA);
	});

	it('with key: duplicate key and primitive items throw', () => {
		const tabs = store<TabDef[]>([{ id: 1, title: 'a' }], { depth: 0, structure: true, key: (tab: TabDef) => tab.id });
		expect(() => tabs.push({ id: 1, title: 'dup' })).toThrow();
		expect(() => store<number[]>([1], { depth: 0, structure: true, key: (n: number) => n })).toThrow();
	});
});
