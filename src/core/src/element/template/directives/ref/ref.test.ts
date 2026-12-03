import { describe, expect, it, vi } from 'vitest';
import { t } from '../../tag-funcs/html/index.js';
import { render, unmount } from '../../render.js';
import { effect } from '../../../../reactive/effect/effect.js';
import { whenFlushed } from '../../../../reactive/effect/scheduler.js';
import { state } from '../../../../reactive/index.js';
import { map } from '../structure/map/index.js';
import { createRef, createRefs, ref } from './index.js';

describe('ref directive', () => {
	it('fills a Ref with the element after render', () => {
		const input = createRef<HTMLInputElement>();
		const host = document.createElement('div');
		render(t`<input ${ref(input)} id="a">`, host);
		expect(input.get()).toBe(host.querySelector('input'));
		expect(host.querySelector('input')!.id).toBe('a');
		expect(host.querySelector('input')!.getAttributeNames().some(n => n.startsWith('@std-ui/core'))).toBe(false);
	});

	it('calls a callback with the element, then undefined on teardown', () => {
		const cb = vi.fn();
		const host = document.createElement('div');
		render(t`<div ${ref(cb)}></div>`, host);
		expect(cb).toHaveBeenCalledTimes(1);
		expect(cb).toHaveBeenLastCalledWith(host.firstElementChild);
		unmount(host);
		expect(cb).toHaveBeenLastCalledWith(undefined);
	});

	it('does not re-fire on re-render with the same ref', () => {
		const cb = vi.fn();
		const host = document.createElement('div');
		const view = () => t`<div ${ref(cb)}></div>`;
		render(view(), host);
		render(view(), host);
		expect(cb).toHaveBeenCalledTimes(1);
	});

	it('does not re-fire an inline callback on every render', () => {
		const calls: unknown[] = [];
		const host = document.createElement('div');
		// A new arrow function each render, the natural way to write `ref(el => ...)`.
		const view = (n: number) => t`<div ${ref(el => calls.push([n, el === undefined ? 'undefined' : 'el']))}></div>`;
		render(view(1), host);
		render(view(2), host);
		render(view(3), host);
		expect(calls).toEqual([[1, 'el']]);
		unmount(host);
		// teardown reaches the latest callback
		expect(calls).toEqual([[1, 'el'], [3, 'undefined']]);
	});

	it('still switches when a callback is replaced by a Ref or the other way round', () => {
		const a = createRef();
		const cb = vi.fn();
		const host = document.createElement('div');
		render(t`<div ${ref(cb)}></div>`, host);
		render(t`<div ${ref(a)}></div>`, host);
		expect(cb).toHaveBeenLastCalledWith(undefined);
		expect(a.get()).toBe(host.firstElementChild);
		render(t`<div ${ref(cb)}></div>`, host);
		expect(a.get()).toBeUndefined();
		expect(cb).toHaveBeenLastCalledWith(host.firstElementChild);
	});

	it('clears the old ref and sets the new one when the ref changes', () => {
		const a = createRef();
		const b = createRef();
		const host = document.createElement('div');
		render(t`<div ${ref(a)}></div>`, host);
		render(t`<div ${ref(b)}></div>`, host);
		expect(a.get()).toBeUndefined();
		expect(b.get()).toBe(host.firstElementChild);
	});

	it('supports several element slots plus attributes on one element', () => {
		const a = createRef();
		const b = createRef();
		const host = document.createElement('div');
		render(t`<div class=${'x'} ${ref(a)} ${ref(b)}></div>`, host);
		expect(a.get()).toBe(host.firstElementChild);
		expect(b.get()).toBe(host.firstElementChild);
		expect(host.firstElementChild!.className).toBe('x');
	});

	it('ignores falsy values and rejects non-directives in an element slot', () => {
		const host = document.createElement('div');
		expect(() => render(t`<div ${false}></div>`, host)).not.toThrow();
		expect(() => render(t`<div ${'oops'}></div>`, document.createElement('div'))).toThrow();
	});

	describe('Refs', () => {
		const lis = (host: Element) => [...host.querySelectorAll('li')];

		it('collects every bound element and drops them on teardown', () => {
			const items = createRefs<HTMLLIElement>();
			const host = document.createElement('div');
			render(t`<ul><li ${ref(items)}></li><li ${ref(items)}></li></ul>`, host);
			expect(items.get()).toEqual(lis(host));
			unmount(host);
			expect(items.get()).toEqual([]);
		});

		it('follows a map: adds new rows, removes dropped ones', async () => {
			const items = createRefs<HTMLLIElement>();
			const list = state(['a', 'b']);
			const host = document.createElement('div');
			render(t`<ul>${map(list, x => t`<li ${ref(items)}>${x}</li>`)}</ul>`, host);
			expect(items.get().map(li => li.textContent)).toEqual(['a', 'b']);
			list.set(['a', 'b', 'c']);
			await whenFlushed();
			expect(items.get().map(li => li.textContent)).toEqual(['a', 'b', 'c']);
			list.set(['c']);
			await whenFlushed();
			expect(items.get().map(li => li.textContent)).toEqual(['c']);
		});

		it('returns document order even after the DOM is reordered', () => {
			const items = createRefs<HTMLLIElement>();
			const host = document.createElement('div');
			render(t`<ul><li ${ref(items)}>a</li><li ${ref(items)}>b</li></ul>`, host);
			const ul = host.querySelector('ul')!;
			ul.append(ul.firstElementChild!);
			expect(items.get().map(li => li.textContent)).toEqual(['b', 'a']);
		});

		it('keeps one binding when the other is torn down', () => {
			const items = createRefs<HTMLLIElement>();
			const host = document.createElement('div');
			render(t`<ul><li ${ref(items)}></li>${false}</ul>`, host);
			const other = document.createElement('div');
			render(t`<ul><li ${ref(items)}></li></ul>`, other);
			expect(items.get()).toHaveLength(2);
			unmount(other);
			expect(items.get()).toEqual(lis(host));
		});

		it('keeps an element bound twice until both bindings are gone', () => {
			const items = createRefs();
			const host = document.createElement('div');
			render(t`<div ${ref(items)} ${ref(items)}></div>`, host);
			expect(items.get()).toEqual([host.firstElementChild]);
			unmount(host);
			expect(items.get()).toEqual([]);
		});

		it('notifies once for a batch of rows', async () => {
			const items = createRefs<HTMLLIElement>();
			const host = document.createElement('div');
			const runs: number[] = [];
			const stop = effect(() => void runs.push(items.get().length));
			await whenFlushed();
			render(t`<ul><li ${ref(items)}></li><li ${ref(items)}></li><li ${ref(items)}></li></ul>`, host);
			await whenFlushed();
			expect(runs).toEqual([0, 3]);
			stop();
		});

		it('removes the element from the old Refs when switching to a Ref or callback', () => {
			const items = createRefs();
			const single = createRef();
			const host = document.createElement('div');
			render(t`<div ${ref(items)}></div>`, host);
			render(t`<div ${ref(single)}></div>`, host);
			expect(items.get()).toEqual([]);
			expect(single.get()).toBe(host.firstElementChild);
			render(t`<div ${ref(items)}></div>`, host);
			expect(single.get()).toBeUndefined();
			expect(items.get()).toEqual([host.firstElementChild]);
		});
	});

	it('supports unquoted attribute values', () => {
		const host = document.createElement('div');
		render(t`<div a=${1}></div>`, host);
		expect(host.firstElementChild!.getAttribute('a')).toBe('1');
	});
});
