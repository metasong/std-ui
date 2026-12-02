import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, state, t } from '@std-ui/core';
import { store } from '../../../../../../reactive/store/index.js';
import { measure } from './measure.directive.js';
import { virtualize } from './virtualize.directive.js';
import { virtualizer } from '../virtualizer.js';

const ITEM = 10;
const tick = () => new Promise((r) => setTimeout(r, 0));
const frame = () => new Promise((r) => requestAnimationFrame(() => r(null)));
const heightOf = (id: number) => 10 + (id % 3) * 5;

class FakeObserver {
	#els = new Set<Element>();
	constructor(private readonly cb: (entries: { target: Element }[]) => void) {}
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
}

describe('virtualize() and the virtualizer options', () => {
	let scroller: HTMLElement;
	let scrollTop = 0;
	let scrollLeft = 0;

	beforeEach(() => {
		scrollTop = 0;
		scrollLeft = 0;
		vi.stubGlobal('ResizeObserver', FakeObserver);
		scroller = document.createElement('div');
		scroller.style.overflow = 'auto';
		for (const prop of ['clientHeight', 'clientWidth']) Object.defineProperty(scroller, prop, { value: 100, configurable: true });
		Object.defineProperty(scroller, 'scrollTop', { get: () => scrollTop, set: (v: number) => void (scrollTop = v), configurable: true });
		Object.defineProperty(scroller, 'scrollLeft', { get: () => scrollLeft, set: (v: number) => void (scrollLeft = v), configurable: true });
		document.body.appendChild(scroller);
		// No layout in jsdom: the list moves up/left as the scroller scrolls; rows are as tall/wide as `data-i` says.
		vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
			const el = this as HTMLElement;
			const isList = el.dataset?.list !== undefined;
			const top = isList ? -scrollTop : 0;
			const left = isList ? -scrollLeft : 0;
			const size = el.dataset?.i !== undefined ? heightOf(Number(el.dataset.i)) : 0;
			return { top, left, bottom: top + size, right: left + size, width: size, height: size, x: left, y: top, toJSON() {} };
		});
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
		scroller.remove();
	});

	const makeList = (n: number) => store(Array.from({ length: n }, (_, id) => ({ id, text: `t${id}` })), { key: (r: { id: number }) => r.id });
	const ids = () => [...scroller.querySelectorAll('.row')].map((e) => Number(e.textContent!.split(':')[0]));
	const spacers = () => [...scroller.querySelectorAll<HTMLElement>('[data-std-ui-spacer]')];

	it('renders the window between two spacers sized from the virtualizer', async () => {
		const list = makeList(1000);
		const v = virtualizer(list, { itemSize: ITEM, extraRows: 1 });
		render(t`<div data-list>${virtualize(v, (r) => t`<div class="row">${r.id}:${r.text}</div>`)}</div>`, scroller);
		await tick();
		expect(ids().length).toBe(11);
		const [top, bottom] = spacers();
		expect(top.style.display).toBe('none');
		expect(bottom.style.height).toBe(`${(1000 - 11) * ITEM}px`);
		expect(top.style.gridColumn).toBe('1 / -1');
		v.dispose();
	});

	it.each(['ul', 'ol'])('uses li spacers inside a %s', async (tag) => {
		const v = virtualizer(makeList(1000), { itemSize: ITEM, extraRows: 1 });
		render(
			tag === 'ul'
				? t`<ul data-list>${virtualize(v, (r) => t`<li class="row">${r.text}</li>`)}</ul>`
				: t`<ol data-list>${virtualize(v, (r, i) => t`<li class="row" value=${i() + 1}>${r.text}</li>`)}</ol>`,
			scroller,
		);
		await tick();
		const [top, bottom] = spacers();
		expect([top.tagName, bottom.tagName, top.parentElement!.tagName]).toEqual(['LI', 'LI', tag.toUpperCase()]);
		v.dispose();
	});

	describe('in a table', () => {
		it('uses row spacers with a colspan taken from the header', async () => {
			const v = virtualizer(makeList(1000), { itemSize: ITEM, extraRows: 1 });
			render(
				t`<table data-list><thead><tr><th>a</th><th colspan="2">b</th></tr></thead><tbody>${virtualize(v, (r) => t`<tr class="row"><td>${r.id}:${r.text}</td></tr>`)}</tbody></table>`,
				scroller,
			);
			await tick();
			const [top, bottom] = spacers();
			expect({
				tags: [top.tagName, bottom.tagName],
				colspan: [top.firstElementChild!.getAttribute('colspan'), bottom.firstElementChild!.getAttribute('colspan')],
				topHidden: top.style.display,
				bottomHeight: (bottom.firstElementChild as HTMLElement).style.height,
				parent: top.parentElement!.tagName,
			}).toEqual({ tags: ['TR', 'TR'], colspan: ['3', '3'], topHidden: 'none', bottomHeight: `${(1000 - ids().length) * ITEM}px`, parent: 'TBODY' });
			v.dispose();
		});

		it('counts the columns from a colgroup when the table has no row but the list', async () => {
			const v = virtualizer(makeList(1000), { itemSize: ITEM, extraRows: 1 });
			render(
				t`<table data-list><colgroup><col><col span="2"></colgroup><tbody>${virtualize(v, (r) => t`<tr class="row"><td>${r.id}</td></tr>`)}</tbody></table>`,
				scroller,
			);
			await tick();
			const [top] = spacers();
			expect(top.firstElementChild!.getAttribute('colspan')).toBe('3');
			v.dispose();
		});

		it('throws in development when there is no header row to count the columns from', async () => {
			const v = virtualizer(makeList(10), { itemSize: ITEM });
			const errors: string[] = [];
			const onError = (e: ErrorEvent) => {
				errors.push(e.message);
				e.preventDefault();
			};
			window.addEventListener('error', onError);
			try {
				render(t`<table><tbody>${virtualize(v, (r) => t`<tr class="row"><td>${r.id}</td></tr>`)}</tbody></table>`, scroller);
				await tick();
			} catch (e) {
				errors.push(String(e));
			}
			window.removeEventListener('error', onError);
			expect(errors.join()).toContain('header row');
			v.dispose();
		});
	});

	it('a host re-render keeps the rows and does not run row again', async () => {
		const v = virtualizer(makeList(100), { itemSize: ITEM, extraRows: 1 });
		let calls = 0;
		const view = () => t`<div data-list>${virtualize(v, (r) => (calls++, t`<div class="row">${r.id}</div>`))}</div>`;
		render(view(), scroller);
		await tick();
		const first = scroller.querySelector('.row');
		const callsBefore = calls;
		render(view(), scroller);
		await tick();
		expect({ same: scroller.querySelector('.row') === first, reran: calls - callsBefore }).toEqual({ same: true, reran: 0 });
		v.dispose();
	});

	it('measures the row elements by itself in variable mode', async () => {
		const v = virtualizer(makeList(100), { extraRows: 0 });
		render(t`<div data-list>${virtualize(v, (r) => t`<div class="row" data-i=${r.id}>${r.id}</div>`)}</div>`, scroller);
		await tick();
		await tick();
		expect(v.totalSize.peek()).not.toBe(100 * 48);
		v.dispose();
	});

	it('leaves a row to its own measure', async () => {
		const v = virtualizer(makeList(100), { extraRows: 0 });
		const observe = vi.spyOn(v, 'observe');
		render(t`<div data-list>${virtualize(v, (r) => t`<div class="row" data-i=${r.id} ${measure(v, () => v.indexOf(r))}>${r.id}</div>`)}</div>`, scroller);
		await tick();
		await tick();
		expect(observe.mock.calls.length).toBe(scroller.querySelectorAll('.row').length);
		v.dispose();
	});
	it('leaves a row to a measure on an inner element', async () => {
		const v = virtualizer(makeList(100), { extraRows: 0 });
		const observe = vi.spyOn(v, 'observe');
		render(t`<div data-list>${virtualize(v, (r) => t`<div class="row"><span data-i=${r.id} ${measure(v, () => v.indexOf(r))}>${r.id}</span></div>`)}</div>`, scroller);
		await tick();
		await tick();
		const tags = new Set(observe.mock.calls.map(([el]) => el.tagName));
		expect({ tags: [...tags], calls: observe.mock.calls.length }).toEqual({ tags: ['SPAN'], calls: scroller.querySelectorAll('.row').length });
		v.dispose();
	});
	it('throws in development when a row is not exactly one element', async () => {
		const v = virtualizer(makeList(100), { extraRows: 0 });
		const errors: string[] = [];
		const onError = (e: ErrorEvent) => {
			errors.push(e.message);
			e.preventDefault();
		};
		window.addEventListener('error', onError);
		render(t`<div data-list>${virtualize(v, (r) => t`<div class="row" data-i=${r.id}>${r.id}</div><span></span>`)}</div>`, scroller);
		await tick();
		await tick();
		window.removeEventListener('error', onError);
		expect(errors.join()).toContain('exactly one root element');
		v.dispose();
	});
	it('works inside a ul: the spacers are lis', async () => {
		const list = makeList(100);
		const v = virtualizer(list, { itemSize: ITEM, extraRows: 0 });
		render(t`<ul data-list>${virtualize(v, (r) => t`<li class="row">${r.id}:${r.text}</li>`)}</ul>`, scroller);
		await tick();
		expect(scroller.querySelectorAll('ul > li[data-std-ui-spacer]').length).toBe(2);
		expect(ids().length).toBe(10);
		v.dispose();
	});

	it('index mode: a signal of an array, with the absolute index from index()', async () => {
		const items = state(Array.from({ length: 300 }, (_, i) => `item ${i}`));
		const v = virtualizer(items, { itemSize: ITEM, extraRows: 0 });
		const seen: number[] = [];
		render(
			t`<div data-list>${virtualize(v, (s, getIndex) => {
				seen.push(getIndex());
				return t`<div class="row">${s}</div>`;
			})}</div>`,
			scroller,
		);
		await tick();
		scrollTop = 100;
		scroller.dispatchEvent(new Event('scroll'));
		await frame();
		await tick();
		expect(scroller.querySelector('.row')!.textContent).toBe('item 10');
		expect(seen.at(-1)).toBe(19);
		v.dispose();
	});

	it('keeps measured sizes with their rows when the list is edited', async () => {
		const list = makeList(200);
		const v = virtualizer(list, { extraRows: 0 });
		render(
			t`<div data-list>${virtualize(v, (r) => t`<div class="row" data-i=${r.id}>${r.id}:${r.text}</div>`)}</div>`,
			scroller,
		);
		await tick();
		await tick();
		const sizeOfRow = (i: number) => v.offsetOf(i + 1) - v.offsetOf(i);
		expect(sizeOfRow(5)).toBe(heightOf(5));

		list.unshift({ id: 5000, text: 'new' }); // every row moves down by one
		await tick();
		expect(sizeOfRow(6)).toBe(heightOf(5)); // row 5 is now at index 6, with its own size
		v.dispose();
	});

	describe('scroll anchoring on edits above the viewport', () => {
		const mount = async (scrollTo: number) => {
			const list = makeList(300);
			const v = virtualizer(list, { itemSize: ITEM, extraRows: 0 });
			render(t`<div data-list>${virtualize(v, (r) => t`<div class="row">${r.id}:${r.text}</div>`)}</div>`, scroller);
			await tick();
			scrollTop = scrollTo;
			scroller.dispatchEvent(new Event('scroll'));
			await frame();
			await tick();
			return { list, v };
		};

		it('keeps the first visible row in place when rows are added above it', async () => {
			const { list, v } = await mount(100);
			list.unshift({ id: 1000, text: 'a' }, { id: 1001, text: 'b' }, { id: 1002, text: 'c' });
			await tick();
			expect(scrollTop).toBe(130);
			expect(scroller.querySelector('.row')!.textContent).toBe('10:t10');
			v.dispose();
		});

		it('follows removals above the viewport', async () => {
			const { list, v } = await mount(100);
			list.splice(0, 4);
			await tick();
			expect(scrollTop).toBe(60);
			expect(scroller.querySelector('.row')!.textContent).toBe('10:t10');
			v.dispose();
		});

		it('leaves the scroll alone at the top, for edits below, and for appends', async () => {
			const top = await mount(0);
			top.list.unshift({ id: 1000, text: 'a' });
			await tick();
			expect(scrollTop).toBe(0);
			top.v.dispose();

			const { list, v } = await mount(100);
			list.push({ id: 2000, text: 'z' });
			list.splice(250, 1);
			await tick();
			expect(scrollTop).toBe(100);
			v.dispose();
		});
	});

	it('horizontal: windows along x', async () => {
		const list = makeList(500);
		const v = virtualizer(list, { itemSize: 20, direction: 'horizontal', extraRows: 0 });
		render(t`<div data-list>${virtualize(v, (r) => t`<div class="row">${r.id}:${r.text}</div>`)}</div>`, scroller);
		await tick();
		scrollLeft = 200;
		scroller.dispatchEvent(new Event('scroll'));
		await frame();
		await tick();
		expect(ids()[0]).toBe(10);
		expect(spacers()[0].style.width).toBe(`${10 * 20}px`);
		await v.scrollTo(100);
		expect(scrollLeft).toBe(100 * 20);
		v.dispose();
	});

	it('a lanes function gets the list width', async () => {
		vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(100);
		const list = makeList(100);
		const v = virtualizer(list, { itemSize: ITEM, extraRows: 0, lanes: (w) => Math.floor(w / 25) });
		render(t`<div data-list>${virtualize(v, (r) => t`<div class="row">${r.id}:${r.text}</div>`)}</div>`, scroller);
		await tick();
		expect(v.lanes.peek()).toBe(4);
		expect(v.range.peek().start % 4).toBe(0);
		v.dispose();
	});

	it('remembers scrollTo calls made before the list is attached', async () => {
		const list = makeList(1000);
		const v = virtualizer(list, { itemSize: ITEM, extraRows: 1 });
		void v.scrollTo(300);
		render(t`<div data-list>${virtualize(v, (r) => t`<div class="row">${r.id}:${r.text}</div>`)}</div>`, scroller);
		await tick();
		expect(scrollTop).toBe(300 * ITEM);
		expect(ids()).toContain(300);
		v.dispose();
	});

	describe('section headers', () => {
		const mount = () => {
			const list = makeList(500);
			const v = virtualizer(list, { itemSize: ITEM, extraRows: 1, isHeader: (r: any) => r.id.peek() % 25 === 0 });
			render(t`<div data-list>${virtualize(v, (r) => t`<div class="row">${r.id}:${r.text}</div>`)}</div>`, scroller);
			return v;
		};
		const scrollTo = async (top: number) => {
			scrollTop = top;
			scroller.dispatchEvent(new Event('scroll'));
			await frame();
			await tick();
		};

		it('keeps the active header rendered first when it has left the window', async () => {
			const v = mount();
			await tick();
			await scrollTo(520); // first visible item 52, the header is 50
			expect(v.pinned.peek()).toEqual([50]);
			expect(ids()[0]).toBe(50);
			expect(ids()[1]).toBe(51); // the window itself starts at 51
			// The header takes a row of layout itself, so the padding is one row smaller.
			expect(spacers()[0].style.height).toBe(`${51 * ITEM - ITEM}px`);
			v.dispose();
		});

		it('does not repeat a header that is inside the window, and drops the pin at the top', async () => {
			const v = mount();
			await tick();
			await scrollTo(500); // first visible 50, window from 49
			expect(v.pinned.peek()).toEqual([]);
			expect(ids().filter((i) => i === 50).length).toBe(1);
			await scrollTo(0);
			expect(v.pinned.peek()).toEqual([]);
			v.dispose();
		});

		it('follows the sections as they change', async () => {
			const v = mount();
			await tick();
			await scrollTo(520);
			expect(v.pinned.peek()).toEqual([50]);
			await scrollTo(800); // first visible 80, the header is 75
			expect(v.pinned.peek()).toEqual([75]);
			expect(ids()[0]).toBe(75);
			v.dispose();
		});
	});

	describe('nested section headers', () => {
		// 0, 100, 200 ... are level 1; 25, 50, 75 ... are level 2.
		const level = (id: number) => (id % 100 === 0 ? 1 : id % 25 === 0 ? 2 : 0);
		const mount = () => {
			const v = virtualizer(makeList(500), { itemSize: ITEM, extraRows: 1, isHeader: (r: any) => level(r.id.peek()) });
			render(t`<div data-list>${virtualize(v, (r) => t`<div class="row">${r.id}:${r.text}</div>`)}</div>`, scroller);
			return v;
		};
		const scrollTo = async (top: number) => {
			scrollTop = top;
			scroller.dispatchEvent(new Event('scroll'));
			await frame();
			await tick();
		};

		it('pins the outer and the inner header, outermost first', async () => {
			const v = mount();
			await tick();
			await scrollTo(1300); // first visible 130: section 100, subsection 125
			expect(v.pinned.peek()).toEqual([100, 125]);
			expect(ids().slice(0, 3)).toEqual([100, 125, 129]);
			// Both headers take layout room, so the padding is two rows smaller.
			expect(spacers()[0].style.height).toBe(`${129 * ITEM - 2 * ITEM}px`);
			v.dispose();
		});

		it('drops a subsection header when a new section starts', async () => {
			const v = mount();
			await tick();
			await scrollTo(3100); // first visible 310: section 300; the subsection 275 belongs to section 200
			expect(v.pinned.peek()).toEqual([300]);
			await scrollTo(2600); // first visible 260: section 200, subsection 250
			expect(v.pinned.peek()).toEqual([200, 250]);
			v.dispose();
		});

		it('keeps only the headers that left the window', async () => {
			const v = mount();
			await tick();
			await scrollTo(1250); // first visible 125 is a header, the window starts at 124
			expect(v.pinned.peek()).toEqual([100]);
			expect(ids().filter((i) => i === 125).length).toBe(1);
			v.dispose();
		});
	});

	describe('options', () => {
		it('rejects bad sizes and missing sources', () => {
			expect(() => virtualizer({ count: 10, itemSize: 0 })).toThrow(/itemSize/);
			expect(() => virtualizer({ itemSize: 10 } as any)).toThrow(/source.*count/);
		});

		it('isHeader needs a source and one lane', () => {
			expect(() => virtualizer({ count: 10, itemSize: 10, isHeader: () => true } as any)).toThrow(/isHeader/);
			expect(() => virtualizer(state([1]), { itemSize: 10, lanes: 2, isHeader: () => true })).toThrow(/isHeader/);
		});

		it('without itemSize, the estimate follows the measured rows', async () => {
			const list = makeList(100);
			const v = virtualizer(list, { extraRows: 0 });
			render(
				t`<div data-list>${virtualize(v, (r) => t`<div class="row" data-i=${r.id}>${r.id}:${r.text}</div>`)}</div>`,
				scroller,
			);
			await tick();
			await tick();
			// Rows are really 10 to 20px; the 48px default would give 4800.
			expect(v.totalSize.peek()).toBeGreaterThan(100 * 10);
			expect(v.totalSize.peek()).toBeLessThan(100 * 20);
			v.dispose();
		});
	});
});
