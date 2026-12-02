import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { map, ref, render, t } from '@std-ui/core';
import { store } from '../../../../../reactive/store/index.js';
import { measure } from './directive/measure.directive.js';
import { virtualizer } from './virtualizer.js';
import { slice } from './slice.js';

const COUNT = 300;
// Rows are really 10, 15 or 20 px; the estimate is wrong on purpose.
const heightOf = (i: number) => 10 + (i % 3) * 5;
const tick = () => new Promise((r) => setTimeout(r, 0));

/** Reports each element once when observed, like a real ResizeObserver, and again on `poke()`. */
const observers: FakeObserver[] = [];
class FakeObserver {
	#els = new Set<Element>();
	/** Observed row elements; the virtualizer also observes its list and scroller. */
	get rows() {
		return [...this.#els].filter((e) => e.classList.contains('row')).length;
	}
	constructor(private readonly cb: (entries: { target: Element }[]) => void) {
		observers.push(this);
	}
	observe(el: Element) {
		this.#els.add(el);
		queueMicrotask(() => this.#els.has(el) && this.cb([{ target: el }]));
	}
	unobserve(el: Element) {
		this.#els.delete(el);
	}
	disconnect() {
		this.#els.clear();
	}
	poke() {
		this.cb([...this.#els].map((target) => ({ target })));
	}
}

describe('virtualizer, variable sizes', () => {
	let scroller: HTMLElement;
	let scrollTop = 0;
	let height = heightOf;

	beforeEach(() => {
		scrollTop = 0;
		height = heightOf;
		observers.length = 0;
		vi.stubGlobal('ResizeObserver', FakeObserver);
		scroller = document.createElement('div');
		scroller.style.overflowY = 'auto';
		Object.defineProperty(scroller, 'clientHeight', { value: 100, configurable: true });
		Object.defineProperty(scroller, 'scrollTop', {
			get: () => scrollTop,
			set: (v: number) => void (scrollTop = v),
			configurable: true,
		});
		document.body.appendChild(scroller);
		vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
			const el = this as HTMLElement;
			const top = el.dataset?.list !== undefined ? -scrollTop : 0;
			const h = el.dataset?.i !== undefined ? height(Number(el.dataset.i)) : 0;
			return { top, bottom: top + h, left: 0, right: 0, width: 0, height: h, x: 0, y: top, toJSON() {} };
		});
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
		scroller.remove();
	});

	const makeList = () => store(Array.from({ length: COUNT }, (_, i) => ({ id: i, text: `t${i}` })), { key: (r: { id: number }) => r.id });

	function mount(extra: { extraRows?: number } = {}) {
		const list = makeList();
		const v = virtualizer({ count: list.length, extraRows: 0, ...extra });
		const s = slice(list as any, v.range);
		render(
			t`<div data-list ${ref(v.list)}>
				${map(s, (r: any) => t`<div class="row" data-i=${r.id} ${measure(v, () => s.indexOf(r))}>${r.id}</div>`)}
			</div>`,
			scroller,
		);
		return { v, list, s };
	}

	/** Where row `end` starts once rows `0..end` are measured: their real sizes, whatever the estimate is. */
	const measuredExtent = (end: number) => {
		let sum = 0;
		for (let i = 0; i < end; i++) sum += heightOf(i);
		return sum;
	};

	it('rows report their size and the total follows', async () => {
		const { v } = mount();
		await tick();
		await tick();
		const { end } = v.range.peek();
		expect(end).toBeGreaterThan(0);
		expect(v.offsetOf(end)).toBe(measuredExtent(end));
		v.dispose();
	});

	it('the range follows real sizes: smaller rows than estimated show more of them', async () => {
		const { v } = mount();
		await tick();
		await tick();
		// 100px viewport, rows avg 15px: more than the 5 rows the estimate alone would give.
		expect(v.range.peek().end).toBeGreaterThan(6);
		v.dispose();
	});

	it('a row resizing is picked up', async () => {
		const { v } = mount();
		await tick();
		await tick();
		height = (i) => (i === 0 ? 50 : heightOf(i));
		for (const o of observers) o.poke();
		expect(v.offsetOf(1) - v.offsetOf(0)).toBe(50);
		v.dispose();
	});

	it('measuring rows above the viewport keeps the first visible row in place', async () => {
		const { v } = mount({ extraRows: 3 });
		await tick();
		scrollTop = 1000;
		scroller.dispatchEvent(new Event('scroll'));
		await new Promise((r) => requestAnimationFrame(() => r(null)));
		await tick();
		await tick();
		const { start, end } = v.range.peek();
		let firstVisible = start;
		while (firstVisible < end && v.offsetOf(firstVisible) < scrollTop) firstVisible++;
		expect(firstVisible).toBeGreaterThan(start); // extraRows rows exist above the viewport
		const place = v.offsetOf(firstVisible) - scrollTop;
		const above = v.offsetOf(firstVisible);

		// The rendered rows above the viewport grow by 30px each.
		height = (i) => heightOf(i) + (i >= start && i < firstVisible ? 30 : 0);
		for (const o of observers) o.poke();

		expect(v.offsetOf(firstVisible)).toBeGreaterThan(above + 30 * (firstVisible - start) - 1); // the layout did move
		expect(v.offsetOf(firstVisible) - scrollTop).toBe(place); // and the scroll position followed it
		v.dispose();
	});

	it('scrollTo an unmeasured row settles on it', async () => {
		const { v } = mount();
		await tick();
		const naive = 200 * 48;
		await v.scrollTo(200);
		await tick();
		expect(v.range.peek().start).toBeLessThanOrEqual(200);
		expect(v.range.peek().end).toBeGreaterThan(200);
		// The rows near the target were measured, so the target moved off the estimate-only position...
		expect(v.offsetOf(200)).not.toBe(naive);
		// ...and the scroll position followed it.
		expect(scrollTop).toBe(v.offsetOf(200));
		v.dispose();
	});

	it('a superseded scrollTo stops', async () => {
		const { v } = mount();
		await tick();
		const first = v.scrollTo(250);
		await v.scrollTo(10);
		await first;
		await tick();
		expect(scrollTop).toBe(v.offsetOf(10));
		v.dispose();
	});

	it('fixed itemSize ignores observe', async () => {
		const v = virtualizer({ count: 50, itemSize: 10 });
		v.observe(document.createElement('div'), () => 0)();
		expect(observers.length).toBe(0);
		v.dispose();
	});

	it('stops observing rows that left the window, even after host re-renders', async () => {
		const list = makeList();
		const v = virtualizer({ count: list.length, extraRows: 0 });
		const s = slice(list as any, v.range);
		const view = () =>
			t`<div data-list ${ref(v.list)}>${map(s, (r: any) => t`<div class="row" data-i=${r.id} ${measure(v, () => s.indexOf(r))}>${r.id}</div>`)}</div>`;
		render(view(), scroller);
		await tick();
		for (let i = 0; i < 3; i++) {
			render(view(), scroller);
			await tick();
		}
		for (const y of [2000, 4000, 6000]) {
			scrollTop = y;
			scroller.dispatchEvent(new Event('scroll'));
			await tick();
		}
		const observed = observers.reduce((n, o) => n + o.rows, 0);
		expect(observed).toBe(scroller.querySelectorAll('.row').length);
		v.dispose();
	});

	it('an earlier observer of an element cannot stop a later one', () => {
		const v = virtualizer({ count: 50 });
		const el = document.createElement('div');
		el.className = 'row';
		const stopFirst = v.observe(el, () => 0);
		const stopSecond = v.observe(el, () => 0);
		const observed = () => observers.reduce((n, o) => n + o.rows, 0);
		stopFirst();
		expect(observed()).toBe(1);
		stopSecond();
		expect(observed()).toBe(0);
		v.dispose();
	});
});