import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { computed, map, ref, render, state, t } from '@std-ui/core';
import { store } from '../../../../../reactive/store/index.js';
import { virtualizer } from './virtualizer.js';
import { slice } from './slice.js';

const ITEM = 10;
const tick = () => new Promise((r) => setTimeout(r, 0));
const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));

describe('virtualizer + slice + map', () => {
	let scroller: HTMLElement;
	let scrollTop = 0;

	beforeEach(() => {
		scrollTop = 0;
		scroller = document.createElement('div');
		scroller.style.overflowY = 'auto';
		Object.defineProperty(scroller, 'clientHeight', { value: 100, configurable: true });
		Object.defineProperty(scroller, 'clientWidth', { value: 100, configurable: true });
		Object.defineProperty(scroller, 'scrollTop', {
			get: () => scrollTop,
			set: (v: number) => void (scrollTop = v),
			configurable: true,
		});
		document.body.appendChild(scroller);
		// No layout in jsdom: only the list's position matters, it moves up as the scroller scrolls.
		vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
			const top = (this as HTMLElement).dataset?.list !== undefined ? -scrollTop : 0;
			return { top, bottom: top, left: 0, right: 0, width: 0, height: 0, x: 0, y: top, toJSON() {} };
		});
	});

	afterEach(() => {
		vi.restoreAllMocks();
		scroller.remove();
	});

	const makeList = (n: number) => store(Array.from({ length: n }, (_, i) => ({ id: i, text: `t${i}` })), { key: (r: { id: number }) => r.id });
	const ids = () => [...scroller.querySelectorAll('.row')].map((e) => Number(e.textContent!.split(':')[0]));
	const pad = (name: string) => scroller.querySelector<HTMLElement>(`[data-pad="${name}"]`)!;

	it('div list: renders only the range, pads from signals', async () => {
		const list = makeList(1000);
		const v = virtualizer({ count: list.length, itemSize: ITEM, extraRows: 1 });
		render(
			t`<div data-list ${ref(v.list)}>
				<div data-pad="top" style=${computed(() => `height:${v.padTop.get()}px`)}></div>
				${map(slice(list as any, v.range), (r: any) => t`<div class="row">${r.id}:${r.text}</div>`)}
				<div data-pad="bottom" style=${computed(() => `height:${v.padBottom.get()}px`)}></div>
			</div>`,
			scroller,
		);
		await tick();
		expect(ids()).toEqual(Array.from({ length: 11 }, (_, i) => i)); // 10 visible rows + 1 extraRows
		expect(pad('bottom').style.height).toBe(`${(1000 - 11) * ITEM}px`);
		v.dispose();
	});

	it('scrolling keeps the rows that stay, and a row that left stops updating', async () => {
		const list = makeList(1000);
		const v = virtualizer({ count: list.length, itemSize: ITEM, extraRows: 1 });
		let calls = 0;
		render(
			t`<div data-list ${ref(v.list)}>
				${map(slice(list as any, v.range), (r: any) => {
					calls++;
					return t`<div class="row">${r.id}:${r.text.get()}</div>`; // a direct read: the row gets its own effect
				})}
			</div>`,
			scroller,
		);
		await tick();
		const stays = [...scroller.querySelectorAll('.row')].find((e) => e.textContent!.startsWith('8:'))!;
		const leaves = (list as any)[2];

		calls = 0;
		scrollTop = 50;
		scroller.dispatchEvent(new Event('scroll'));
		await frame();
		await tick();
		expect(ids()[0]).toBe(4);
		expect([...scroller.querySelectorAll('.row')]).toContain(stays); // same DOM node
		expect(calls).toBe(ids().length - (11 - 4)); // only entering rows were built

		calls = 0;
		leaves.text.set('changed'); // row 2 is out of the window now
		await tick();
		expect(calls).toBe(0);

		(list as any)[8].text.set('changed'); // row 8 is in
		await tick();
		expect(calls).toBe(1);
		expect(stays.textContent).toBe('8:changed');
		v.dispose();
	});

	it('count signal: a shorter list shrinks the range and the padding', async () => {
		const list = makeList(30);
		const v = virtualizer({ count: list.length, itemSize: ITEM, extraRows: 1 });
		render(
			t`<div data-list ${ref(v.list)}>
				${map(slice(list as any, v.range), (r: any) => t`<div class="row">${r.id}:${r.text}</div>`)}
				<div data-pad="bottom" style=${computed(() => `height:${v.padBottom.get()}px`)}></div>
			</div>`,
			scroller,
		);
		await tick();
		expect(ids().length).toBe(11);
		list.set(list.peek().slice(0, 5));
		await tick();
		expect(ids()).toEqual([0, 1, 2, 3, 4]);
		expect(pad('bottom').style.display).not.toBe('block');
		expect(v.totalSize.peek()).toBe(5 * ITEM);
		v.dispose();
	});

	it('table: <tr> padding rows from the same numbers', async () => {
		const list = makeList(500);
		const v = virtualizer({ count: list.length, itemSize: ITEM, extraRows: 0 });
		render(
			t`<table><tbody data-list ${ref(v.list)}>
				<tr data-pad="top" style=${computed(() => `height:${v.padTop.get()}px`)}></tr>
				${map(slice(list as any, v.range), (r: any) => t`<tr class="row"><td>${r.id}:${r.text}</td></tr>`)}
				<tr data-pad="bottom" style=${computed(() => `height:${v.padBottom.get()}px`)}></tr>
			</tbody></table>`,
			scroller,
		);
		await tick();
		scrollTop = 200;
		scroller.dispatchEvent(new Event('scroll'));
		await frame();
		await tick();
		expect(ids()[0]).toBe(20);
		expect(ids().length).toBe(10);
		expect(pad('top').style.height).toBe(`${20 * ITEM}px`);
		expect(pad('bottom').style.height).toBe(`${(500 - 30) * ITEM}px`);
		expect(scroller.querySelectorAll('tbody > tr').length).toBe(12); // padding rows are real <tr>
		v.dispose();
	});

	it('lanes: the range snaps to row boundaries', async () => {
		const list = makeList(100);
		const v = virtualizer({ count: list.length, itemSize: ITEM, extraRows: 0, lanes: 4 });
		render(
			t`<div data-list ${ref(v.list)}>
				${map(slice(list as any, v.range), (r: any) => t`<div class="row">${r.id}:${r.text}</div>`)}
			</div>`,
			scroller,
		);
		await tick();
		scrollTop = 25; // inside row 2 (items 8..11); the viewport ends in row 12
		scroller.dispatchEvent(new Event('scroll'));
		await frame();
		await tick();
		expect(v.range.peek().start % 4).toBe(0);
		expect(v.range.peek()).toEqual({ start: 8, end: 52 });
		expect(ids()[0]).toBe(8);
		v.dispose();
	});

	it('index mode: a plain array signal slices and renders', async () => {
		const items = state(Array.from({ length: 200 }, (_, i) => `item ${i}`));
		const v = virtualizer({ count: computed(() => items.get().length), itemSize: ITEM, extraRows: 0 });
		render(
			t`<div data-list ${ref(v.list)}>
				${map(slice(items, v.range), (s: string) => t`<div class="row">${s}</div>`)}
			</div>`,
			scroller,
		);
		await tick();
		expect(scroller.querySelectorAll('.row').length).toBe(10);
		expect(scroller.querySelector('.row')!.textContent).toBe('item 0');
		v.dispose();
	});

	it('measure(): a taller row moves the range and the padding', () => {
		const v = virtualizer({ count: 100, itemSize: ITEM, extraRows: 0 });
		const before = v.totalSize.peek();
		v.measure(0, 50);
		expect(v.totalSize.peek()).toBe(before + 40);
		v.dispose();
	});

	it('reads the gap from the container CSS', async () => {
		const v = virtualizer({ count: 100, itemSize: 10, extraRows: 0 });
		const list = document.createElement('div');
		list.dataset.list = '';
		list.style.rowGap = '6px';
		scroller.appendChild(list);
		v.list(list);
		await tick();
		const hidden = 100 - v.range.peek().end;
		expect(v.padBottom.peek()).toBe(hidden * 16 - 6);
		v.dispose();
	});
});