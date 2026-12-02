import { computed, ref, t, type ReadableSignal, type RefCallback } from '@std-ui/core';
import { measureRows } from './measure.directive.js';
import type { Virtualizer } from '../virtualizer.js';
import { DEV } from '../../../../../../dev/flag.js';

const TABLE_SECTIONS = new Set(['TBODY', 'THEAD', 'TFOOT']);

/**
 * Column count of the table around `section`: the widest row already in it (normally the header), or the `<col>`s of
 * its `<colgroup>` when no row can say, such as a table that holds only the virtualized rows.
 */
function tableColumns(section: Element): number {
	const table = section.closest('table');
	let widest = 0;
	for (const r of table?.rows ?? []) {
		let n = 0;
		for (const c of r.cells) n += c.colSpan;
		widest = Math.max(widest, n);
	}
	if (widest) return widest;
	let cols = 0;
	for (const c of table?.querySelectorAll('colgroup > col') ?? []) cols += (c as HTMLTableColElement).span;
	return cols;
}

const cache = new WeakMap<Virtualizer<any>, Spacers>();

/**
 * The two spacer elements around a virtualized list, in the flavour its container needs: `div`s anywhere, and
 * `<li>`s in a `ul` / `ol` and `<tr><td colspan>` rows in a table section, which only takes rows. One per virtualizer, so a rebuild reuses the
 * signals and the measuring hookup.
 */
export class Spacers {
	static of(v: Virtualizer<any>): Spacers {
		let s = cache.get(v);
		if (!s) cache.set(v, (s = new Spacers(v)));
		return s;
	}

	readonly #v: Virtualizer<any>;
	#current: Element | undefined;
	#stopMeasuring = () => {};

	// The spacers sit directly in the list's container, which is the element that scrolls and lays out.
	readonly #attach: RefCallback = (el) => {
		if (el === this.#current) return;
		this.#stopMeasuring();
		this.#current = el;
		this.#v.list(el?.parentElement ?? undefined);
		if (el && this.#v.variable) this.#stopMeasuring = measureRows(this.#v, el);
	};

	readonly #top: ReadableSignal<string>;
	readonly #bottom: ReadableSignal<string>;
	// Table spacers: the `<td>` carries the height, the `<tr>` only hides itself when there is none.
	readonly #topRow: ReadableSignal<string>;
	readonly #bottomRow: ReadableSignal<string>;
	readonly #topCell: ReadableSignal<string>;
	readonly #bottomCell: ReadableSignal<string>;

	private constructor(v: Virtualizer<any>) {
		this.#v = v;
		// Span every track so a spacer never takes a single grid cell.
		const base = `${v.horizontal ? 'grid-row:1/-1;align-self:stretch' : 'grid-column:1/-1'};flex:none;margin:0;padding:0;border:0;visibility:hidden;pointer-events:none`;
		const prop = v.horizontal ? 'width' : 'height';
		const block = (size: number) => (size > 0 ? `display:block;${prop}:${size}px;${base}` : `display:none;${base}`);
		const row = (size: number) => (size > 0 ? 'display:table-row;visibility:hidden;pointer-events:none' : 'display:none');
		const cell = (size: number) => `height:${size}px;margin:0;padding:0;border:0;line-height:0`;
		this.#top = computed(() => block(v.padTop.get()));
		this.#bottom = computed(() => block(v.padBottom.get()));
		this.#topRow = computed(() => row(v.padTop.get()));
		this.#bottomRow = computed(() => row(v.padBottom.get()));
		this.#topCell = computed(() => cell(v.padTop.get()));
		this.#bottomCell = computed(() => cell(v.padBottom.get()));
	}

	/** `<td colspan>` count when `parent` is a table section; 0 for any other container. */
	#columns(parent: Element | null): number {
		if (!parent || !(TABLE_SECTIONS.has(parent.tagName) || parent.tagName === 'TABLE')) return 0;
		const columns = TABLE_SECTIONS.has(parent.tagName) && !this.#v.horizontal ? tableColumns(parent) : 0;
		// Without a count the spacer would be one narrow cell, which skews the column widths.
		if (DEV && !columns) throw new Error('std-ui virtualize(): in a table, put the list in a <tbody> (vertical only) of a table that already has a header row or a <colgroup> to count the columns from; otherwise use the headless virtualizer with your own spacer rows.');
		return columns || 1;
	}

	/** `rows` between the two spacers, as `tr`s in a table section, `li`s in a `ul` / `ol` and `div`s elsewhere. */
	wrap(rows: unknown, parent: Element | null): unknown {
		const columns = this.#columns(parent);
		// The spacers are `aria-hidden` and styled by us, so the tag changes neither.
		if (columns) {
			return t`<tr aria-hidden="true" data-std-ui-spacer ${ref(this.#attach)} style=${this.#topRow}><td colspan=${columns} style=${this.#topCell}></td></tr>${rows}<tr aria-hidden="true" data-std-ui-spacer style=${this.#bottomRow}><td colspan=${columns} style=${this.#bottomCell}></td></tr>`;
		}
		// `display:block` keeps the `li` spacers out of the `ol` numbering.
		if (parent?.tagName === 'UL' || parent?.tagName === 'OL') {
			return t`<li aria-hidden="true" data-std-ui-spacer ${ref(this.#attach)} style=${this.#top}></li>${rows}<li aria-hidden="true" data-std-ui-spacer style=${this.#bottom}></li>`;
		}
		return t`<div aria-hidden="true" data-std-ui-spacer ${ref(this.#attach)} style=${this.#top}></div>${rows}<div aria-hidden="true" data-std-ui-spacer style=${this.#bottom}></div>`;
	}
}
