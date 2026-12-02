import { CHANGES, effect, ROWS, state, subtle, type ReadableSignal, type RowChangeReader, type RowOp, type RowSource } from '@std-ui/core';
import { DEV } from '../../../../../dev/flag.js';
import { computeWindow, rowCount, RowModel, scrollTarget, spacerSize, type ScrollAlign } from './model/layout.js';
import { Axis, type Scroller } from './dom/axis.js';
import { ScrollerBinding } from './dom/scroller-binding.js';
import { slice, type SlicedRows } from './slice.js';
import { ListStructure } from './model/structure.js';

export interface VirtualizerOptions<T = any> {
	/**
	 * What is listed. A row source (a `stateArray`) is keyed by its row objects; a signal of an array by position.
	 * Gives `slice`, `indexOf` and `isHeader`, and measured sizes follow their rows when the list is edited.
	 * Without it, set `count`.
	 */
	source?: RowSource<T & object> | ReadableSignal<readonly T[] | null | undefined>;
	/** Number of items, fixed or a signal, for a list that is not a `source`. */
	count?: number | ReadableSignal<number>;
	/** Fixed mode: px size of every row along the scroll direction. Exact, nothing is measured. */
	itemSize?: number;
	/** Items per row across the scroll direction; a function gets the list's cross size and runs again on resize. */
	lanes?: number | ((crossSize: number) => number);
	/** Extra rows rendered beyond each edge of the viewport. Default 3. */
	extraRows?: number;
	direction?: 'vertical' | 'horizontal'; // later may horizontal-rtl, vertical-reverse
	/** Scroll container; defaults to the nearest scrollable ancestor, else the page. */
	scroller?: Scroller;
	/**
	 * Marks section headers: `true` or a level, 1 being the outermost, for nested sections. The headers in force at the top
	 * of the viewport (the closest one, and the closest earlier header of each lower level) stay in `slice` even when
	 * they have scrolled out of `range` (see `pinned`); giving them `position: sticky` is up to you. Needs a `source`
	 * and one lane.
	 * The header list is rebuilt when the source's structure changes.
	 */
	isHeader?: (item: T, index: number) => boolean | number;
}

/** Items to render, `end` exclusive; `start` is a multiple of `lanes`, so a row is never cut. */
export interface ItemRange {
	readonly start: number;
	readonly end: number;
}

interface Measured {
	index: () => number;
	size: number;
}

const sameList = (a: readonly number[], b: readonly number[]) => a.length === b.length && a.every((v, i) => v === b[i]);
const sameRange = (a: ItemRange, b: ItemRange) => a.start === b.start && a.end === b.end;
const noop = () => {};
/** Row size assumed until a first row is measured (48 is a Material list row); too high is safer than too low, since a growing scroll size is what Chrome handles badly in a thumb drag. */
const FIRST_ESTIMATE = 48;
/** Items in `range` while there is no viewport to measure (first render, server, jsdom). */
const ITEMS_WITHOUT_VIEWPORT = 20;
const frame = () => new Promise<void>((r) => requestAnimationFrame(() => r()));

/**
 * Headless windowing: works out which items are visible and how much room the others take, and renders nothing.
 * Markup (spacers, table rows, transforms) is the caller's; render `v.slice` with `map`, or use `virtualize()` for
 * the common list.
 *
 * `S` is the type of `slice`: what `map` gets.
 */
export class Virtualizer<S = never> {
	readonly range = state<ItemRange>({ start: 0, end: 0 }, { equals: sameRange });
	/** Px of room before the first rendered row (after subtracting the one `gap` that separates it from that row). */
	readonly padTop = state(0);
	readonly padBottom = state(0);
	readonly totalSize = state(0);
	readonly lanes = state(1);
	/** Indices of the section headers to render before `range` because they have scrolled out of it, outermost first. */
	readonly pinned = state<readonly number[]>([], { equals: sameList });
	/** The items in `range` (and `pinned`), as a source `map` renders. Only with a `source`. */
	readonly slice!: S;
	readonly horizontal: boolean;

	readonly #opts: VirtualizerOptions;
	readonly #axis: Axis;
	readonly #model: RowModel;
	readonly #variable: boolean;
	readonly #refMode: boolean;
	readonly #stop: (() => void) | undefined;
	readonly #measured = new Map<Element, Measured>();
	readonly #structure: ListStructure;
	/** Follows the source's edits when it reports them; each edit then costs its own size, not the list's. */
	readonly #reader: RowChangeReader<unknown> | undefined;
	#estimate: number;
	#observer: ResizeObserver | undefined;
	#binding: ScrollerBinding | undefined;
	#heldSize: number | undefined;
	#slack = 0;
	#list: Element | undefined;
	#listTop = 0;
	#aim = 0;
	/** The container's CSS gap along the scroll direction, read from it when attached and on resize. */
	#gap = 0;
	#pendingScroll: [number, { align?: ScrollAlign }] | undefined;

	constructor(opts: VirtualizerOptions) {
		const { itemSize, source, count, isHeader } = opts;
		if (itemSize !== undefined && !(itemSize > 0)) {
			throw new Error(DEV ? 'std-ui virtualizer(): itemSize must be > 0.' : 'virtualizer(): itemSize must be > 0');
		}
		if (source === undefined && count === undefined) {
			throw new Error(DEV ? 'std-ui virtualizer(): set `source` or `count`.' : 'virtualizer(): set source or count');
		}
		if (isHeader && (source === undefined || (typeof opts.lanes === 'number' && opts.lanes > 1))) {
			throw new Error(DEV ? 'std-ui virtualizer(): isHeader needs a `source` and one lane.' : 'virtualizer(): isHeader needs a source and lanes = 1');
		}
		this.#opts = opts;
		this.horizontal = opts.direction === 'horizontal';
		this.#axis = new Axis(this.horizontal);
		this.#variable = itemSize === undefined;
		this.#estimate = itemSize ?? FIRST_ESTIMATE;
		this.#model = new RowModel(this.#estimate, 0);
		this.#refMode = typeof source === 'object' && source !== null && ROWS in source;
		this.#structure = new ListStructure(isHeader);
		this.#reader = this.#refMode ? (source as RowSource<object>)[CHANGES]?.() : undefined;
		if (source !== undefined) {
			this.slice = slice(source as any, this.range, this.pinned) as S;
		}
		if (source !== undefined || typeof count !== 'number') {
			this.#stop = effect(
				() => {
					// The only tracked reads: the list's structure (or length). Everything after is untracked.
					const items = this.#readItems();
					const ops = this.#reader?.read();
					if (!items) this.#count();
					subtle.untrack(() => this.#structureChanged(items, ops));
				},
				null,
				{ name: 'virtualizer source' },
			);
		} else this.#structureChanged(undefined);
	}

	/** True when item sizes are measured (no itemSize). */
	get variable(): boolean {
		return this.#variable;
	}

	/** Bind it to the list's container with `ref(v.list)`; the scroller is found from there. */
	readonly list = (el: Element | undefined): void => {
		if (el === this.#list) return;
		this.#detach();
		if (!el) return;
		this.#list = el;
		this.#attach();
	};

	/**
	 * Reports an element's size now and whenever it changes (variable mode); a fixed `itemSize` ignores it. `getIndex` is
	 * read when a size arrives, since a row's position moves. Returns the function that stops observing. Rows use the
	 * `measure` directive rather than calling this.
	 */
	observe(el: Element, getIndex: () => number): () => void {
		if (!this.#variable) return noop;
		this.#observer ??= new ResizeObserver((entries) => this.#onResize(entries.map((e) => e.target)));
		const entry: Measured = { index: getIndex, size: 0 };
		this.#measured.set(el, entry);
		this.#observer.observe(el);
		// A later observer of the same element replaced this entry; the earlier one's stop must not remove it.
		return () => {
			if (this.#measured.get(el) !== entry) return;
			this.#observer?.unobserve(el);
			this.#measured.delete(el);
		};
	}

	/** Reports a row's real size directly; `index` is any item of that row. */
	measure(index: number, size: number): void {
		if (this.#model.setHeight(Math.floor(index / this.lanes.peek()), size)) this.#refresh();
	}

	/** Index in the whole list of a row object of `slice` (a row source), or -1. */
	indexOf(row: object): number {
		return (this.slice as unknown as SlicedRows<object> | undefined)?.indexOf?.(row) ?? -1;
	}

	/**
	 * Index in the whole list of the item at `local` in `slice`. For a signal of an array, where rows have no identity
	 * to look up with `indexOf`. Reads `range` and `pinned` untracked, so call it when the index is needed, not to
	 * make an effect follow it.
	 * @param local Position in `slice`: pinned headers first, then the items of `range`.
	 * @returns The item's index in the source: a pinned header's own index, else `range.start` plus its place among
	 * the items after the pinned ones.
	 */
	absoluteIndex(local: number): number {
		const { start } = this.range.peek();
		const pins = this.pinned.peek();
		return local < pins.length ? pins[local] : start + local - pins.length;
	}

	/** Start of item `index`'s row, relative to the list's leading edge. */
	offsetOf(index: number): number {
		return this.#model.offset(Math.floor(index / this.lanes.peek()));
	}

	/**
	 * Scrolls the item's row into view. Fixed mode lands at once. Variable mode re-aims as rows around the target are
	 * measured, so the promise settles after a few frames. Before the list is attached, the call is kept and run then.
	 * A newer call cancels one still settling.
	 *
	 * @param index Item to show, in the whole list. Clamped to the first and last item. With `lanes > 1` the target is
	 * the row that holds it.
	 * @param options.align Where the row lands in the viewport; `'start'` when left out.
	 * - `'start'`: row at the leading edge.
	 * - `'center'`: row in the middle.
	 * - `'end'`: row at the trailing edge.
	 * - `'nearest'`: the least scrolling that shows it, none if it is already fully visible.
	 * @returns Settles when the position is final: at once in fixed mode, after a few frames in variable mode. Also
	 * settles, without scrolling, when the list is not attached yet or a newer call took over.
	 */
	async scrollTo(index: number, options: { align?: ScrollAlign } = {}): Promise<void> {
		const token = ++this.#aim;
		let pos: number | undefined;
		for (let pass = 0; pass < 6; pass++) {
			const scroller = this.#binding?.scroller;
			if (!scroller) {
				this.#pendingScroll = [index, options];
				return;
			}
			const next = this.#target(scroller, index, options.align ?? 'start');
			if (pos !== undefined && Math.abs(next - pos) < 1 && Math.abs(this.#axis.scrollPos(scroller) - next) < 1) return;
			pos = next;
			this.#axis.setScrollPos(scroller, pos);
			this.#refresh();
			if (!this.#variable) return;
			// Rows render a microtask later and report their size on the next frame; the target moves with them.
			await frame();
			await frame();
			if (token !== this.#aim) return;
		}
	}

	dispose(): void {
		this.#aim++;
		this.#stop?.();
		this.#reader?.release();
		this.#observer?.disconnect();
		this.#observer = undefined;
		this.#measured.clear();
		this.#detach();
	}

	// --- reads --------------------------------------------------------------------------------------------------

	/** Tracked read of the source's structure; undefined when the list is just a `count`. */
	#readItems(): readonly unknown[] | undefined {
		const { source } = this.#opts;
		if (source === undefined) return undefined;
		if (this.#refMode) return (source as RowSource<object>)[ROWS]();
		return (source as ReadableSignal<readonly unknown[] | null | undefined>).get() ?? [];
	}

	#count(): number {
		const { count } = this.#opts;
		if (this.#opts.source !== undefined) return this.#structure.items.length;
		return typeof count === 'number' ? count : count!.get();
	}

	#target(scroller: Scroller, index: number, align: ScrollAlign): number {
		const offset = this.#axis.scrollPos(scroller) - this.#listTop;
		const rel = scrollTarget(this.#model, this.#count(), this.lanes.peek(), index, align, offset, this.#axis.viewport(scroller));
		return Math.max(0, rel + this.#listTop);
	}

	// --- structure ----------------------------------------------------------------------------------------------

	#structureChanged(items: readonly unknown[] | undefined, ops?: RowOp<unknown>[] | null): void {
		if (items) {
			const s = this.#structure;
			const model = this.#model;
			// Edits are replayed only with one item per row; a fixed size has no model heights to splice.
			const replay = ops && this.lanes.peek() === 1;
			const scroller = this.#binding?.scroller;
			const offset = scroller ? this.#axis.scrollPos(scroller) - this.#listTop : 0;
			// At the very top nothing is anchored: an item added there is meant to be seen.
			const anchorRow = replay && offset > 0 ? model.rowAt(offset) : -1;
			const anchorTop = anchorRow >= 0 ? model.offset(anchorRow) : 0;
			const remap = replay ? s.apply(ops, items, this.#variable ? model : undefined) : undefined;
			if (remap) {
				this.#refresh();
				const row = anchorRow >= 0 ? remap(anchorRow) : -1;
				if (row >= 0 && scroller) {
					const delta = model.offset(row) - anchorTop;
					if (Math.abs(delta) >= 0.5) {
						this.#axis.setScrollPos(scroller, this.#axis.scrollPos(scroller) + delta);
						this.#refresh();
					}
				}
				return;
			}
			s.reset(items);
			if (this.#refMode && this.#variable) s.restoreSizes(model, this.lanes.peek(), this.#estimate, this.#gap);
		}
		this.#refresh();
	}
	// --- measuring ----------------------------------------------------------------------------------------------

	#onResize(els: Element[]): void {
		let any = false;
		for (const el of els) {
			const m = this.#measured.get(el);
			if (!m) continue;
			m.size = el.getBoundingClientRect()[this.#axis.sizeProp];
			any = true;
		}
		if (any) this.#applyMeasured();
	}

	/** A row is as large as its largest item, so sizes are combined per row before they reach the model. */
	#applyMeasured(): void {
		// Applying a size shifts the scroll position (anchoring) and the padding, both of which move a
		// held thumb off the pointer, and #holdSize cannot absorb a scroll write. Applied on release.
		if (this.#heldSize !== undefined) return;
		const lanes = this.lanes.peek();
		const items = this.#structure.items;
		const rows = new Map<number, number>();
		for (const m of this.#measured.values()) {
			const i = m.index();
			if (i < 0 || m.size <= 0) continue; // out of the list (or not laid out) yet
			if (this.#refMode && i < items.length) this.#structure.sizes.set(items[i], m.size);
			const row = Math.floor(i / lanes);
			rows.set(row, Math.max(rows.get(row) ?? 0, m.size));
		}
		const model = this.#model;
		const scroller = this.#binding?.scroller;
		// Rows above the viewport may change size: keep the first visible row where it is.
		const anchorRow = scroller ? model.rowAt(this.#axis.scrollPos(scroller) - this.#listTop) : 0;
		const anchorOffset = model.offset(anchorRow);
		let changed = false;
		for (const [row, size] of rows) if (model.setHeight(row, size)) changed = true;
		if (this.#variable) {
			const mean = model.measuredAverage();
			if (mean !== undefined && Math.abs(mean - this.#estimate) >= 1) {
				this.#estimate = mean;
				changed = true;
			}
		}
		if (!changed) return;
		this.#refresh();
		if (scroller) {
			const delta = model.offset(anchorRow) - anchorOffset;
			if (Math.abs(delta) >= 0.5) {
				this.#axis.setScrollPos(scroller, this.#axis.scrollPos(scroller) + delta);
				this.#refresh();
			}
		}
	}

	// --- attaching ----------------------------------------------------------------------------------------------

	#attach(): void {
		const list = this.#list;
		if (!list || this.#binding?.scroller) return;
		this.#binding ??= new ScrollerBinding(
			list,
			{
				scroll: () => {
					this.#refresh();
					// Queued after the render flush that #refresh schedules, so the DOM is current. A
					// ResizeObserver would deliver the correction a frame late, as a size increase.
					if (this.#heldSize !== undefined) queueMicrotask(() => this.#holdSize());
				},
				resize: () => {
					this.#syncGap();
					this.#refresh();
					this.#holdSize();
				},
				rowResize: () => {
					this.#refresh();
					this.#holdSize();
				},
				dragStart: () => {
					this.#heldSize = this.#scrollSize();
					this.#slack = 0;
				},
				dragEnd: () => {
					this.#heldSize = undefined;
					this.#slack = 0;
					this.#refresh();
					this.#applyMeasured();
				},
			},
			list,
		);
		if (this.#binding.attach(this.#opts.scroller)) {
			this.#syncGap();
			this.#refresh();
			const pending = this.#pendingScroll;
			this.#pendingScroll = undefined;
			if (pending) void this.scrollTo(...pending);
		}
		// Not in the document yet: the first layout is not final, so try again once it is.
		else queueMicrotask(() => this.#attach());
	}

	#detach(): void {
		this.#binding?.detach();
		this.#binding = undefined;
		this.#list = undefined;
	}

	// --- window -------------------------------------------------------------------------------------------------

	#syncGap(): void {
		const list = this.#list;
		if (!list) return;
		const style = getComputedStyle(list);
		const raw = this.horizontal ? style.columnGap : style.rowGap;
		// `normal` and a percentage are not px: the first means no gap, and the second is not supported.
		const gap = raw.endsWith('%') ? Number.NaN : Number.parseFloat(raw);
		this.#gap = Number.isFinite(gap) ? gap : 0;
	}

	#lanes(): number {
		const { lanes = 1 } = this.#opts;
		const n = typeof lanes === 'function' ? lanes(this.#axis.crossSize(this.#list instanceof Element ? this.#list : null)) : lanes;
		return Math.max(1, Math.floor(n) || 1);
	}

	#scrollSize(): number {
		const s = this.#binding?.scroller;
		if (!(s instanceof Element)) return 0;
		return this.#axis.horizontal ? s.scrollWidth : s.scrollHeight;
	}

	/**
	 * Chrome drops a thumb-drag pointer move whenever the scroll size grows, so the thumb drifts off
	 * the pointer. Rows render a few px off their modelled size on every slide; while the thumb is
	 * held, the bottom padding absorbs that so the size stays exactly the one at press. Shrinking is
	 * absorbed too: the size growing back afterwards would count as an increase.
	 */
	#holdSize(): void {
		if (this.#heldSize === undefined) return;
		const excess = this.#scrollSize() - this.#heldSize;
		if (Math.abs(excess) < 0.5) return;
		this.#slack += excess;
		this.#refresh();
	}

	#refresh(): void {
		const { extraRows = 3 } = this.#opts;
		const gap = this.#gap;
		const count = this.#count();
		const lanes = this.#lanes();
		const model = this.#model;
		model.configure(this.#estimate, gap, rowCount(count, lanes));

		const scroller = this.#binding?.scroller;
		const viewport = this.#axis.viewport(scroller);
		let win;
		let firstRow = 0;
		if (!scroller || !this.#list || viewport <= 0) {
			const rows = Math.ceil(ITEMS_WITHOUT_VIEWPORT / lanes);
			win = computeWindow(model, count, lanes, 0, model.offset(rows) - 1, 0);
		} else {
			this.#listTop = this.#axis.contentPos(this.#list, scroller);
			const offset = this.#axis.scrollPos(scroller) - this.#listTop;
			firstRow = model.rowAt(offset);
			win = computeWindow(model, count, lanes, offset, viewport, extraRows);
		}

		// Headers in force at the top row that have left the range; the ones inside it are rendered anyway.
		const pinned = this.#opts.isHeader ? this.#structure.stackAt(firstRow).filter((i) => i < win.start) : [];
		let top = spacerSize(model, 0, win.startRow);
		if (pinned.length) {
			// Each pinned header takes layout room itself (size + gap), so the padding shrinks by that.
			let hidden = model.offset(win.startRow);
			for (const p of pinned) hidden -= model.height(p) + gap;
			top = hidden > 0 ? hidden - gap : 0;
		}
		this.lanes.set(lanes);
		this.pinned.set(pinned);
		this.range.set({ start: win.start, end: win.end });
		this.padTop.set(top);
		this.padBottom.set(Math.max(0, spacerSize(model, win.endRow, model.rows) - this.#slack));
		this.totalSize.set(model.total());
	}
}

type Layout = Omit<VirtualizerOptions, 'source' | 'isHeader'>;
type Header<T> = { isHeader?: (item: T, index: number) => boolean | number };

/**
 * Creates a headless virtualizer over a row source (a `stateArray`). Measured sizes follow their rows when the list is
 * edited.
 *
 * @param source The rows. `v.slice` is a row source of the visible rows, to render with `map`.
 * @param opts Layout options: `itemSize` (fixed; leave it out for variable sizes), `lanes`, `extraRows`, `direction`,
 *   `scroller`, and `isHeader` for section headers.
 */
export function virtualizer<R extends object>(source: RowSource<R>, opts?: Layout & Header<R>): Virtualizer<SlicedRows<R>>;
/**
 * Creates a headless virtualizer over a signal of an array. Sizes stay with positions, not with items.
 *
 * @param source The items. `v.slice` is a signal of the visible items, to render with `map`.
 * @param opts Layout options, as for a row source.
 */
export function virtualizer<T>(
	source: ReadableSignal<readonly T[] | null | undefined>,
	opts?: Layout & Header<T>,
): Virtualizer<ReadableSignal<readonly T[]>>;
/**
 * Creates a headless virtualizer for a list that is only a count, with no items to slice: render rows from the
 * absolute indexes in `v.range`.
 *
 * @param opts Layout options plus `count`, a number or a signal of one. `isHeader` is not available.
 */
export function virtualizer(opts: Layout & { count: NonNullable<VirtualizerOptions['count']> }): Virtualizer<never>;
export function virtualizer(a: any, b?: any): Virtualizer<any> {
	// A source is a signal or a RowSource; anything else is the options of a `count` list.
	const isSource = a !== null && typeof a === 'object' && (ROWS in a || typeof a.get === 'function');
	return new Virtualizer(isSource ? { ...b, source: a } : a);
}
