import { DEV } from '../../../../../../dev/flag.js';
import { assertPosition, Directive, directive, noChange, peekSignal, PartType, ROWS, type ElementPartInfo, type PartInfo, type ReadableSignal, type RowSource } from '@std-ui/core';
import type { Virtualizer } from '../virtualizer.js';

const noop = () => {};

/** Set on an element `measure` sizes, so `measureRows` leaves that row to it. */
const MEASURE_ATTR = 'data-std-ui-measure';
/** Marks the two spacers `virtualize` renders; the same literal is in its templates. */
const SPACER_ATTR = 'data-std-ui-spacer';

class MeasureDirective extends Directive {
	#el: Element | undefined;
	#v: Virtualizer<any> | undefined;
	#getIndex: () => number = () => -1;
	#stop = noop;

	constructor(partInfo: PartInfo) {
		super(partInfo);
		assertPosition(partInfo.type === PartType.ELEMENT, 'measure', DEV && 'an element, e.g. <div ${measure(v, getIndex)}>');
	}

	// A host re-render hands in a new `getIndex` closure; swapping it keeps the observation, which is why the state lives
	// here and not in a callback that `ref` would replace without telling it.
	override update(part: ElementPartInfo, v: Virtualizer<any>, getIndex: () => number) {
		this.#getIndex = getIndex;
		if (part.element !== this.#el || v !== this.#v) {
			this.#stop();
			this.#el = part.element;
			this.#v = v;
			part.element.setAttribute(MEASURE_ATTR, '');
			this.#stop = v.observe(part.element, () => this.#getIndex());
		}
		return noChange;
	}

	override disconnected(): void {
		this.#stop();
		this.#stop = noop;
		this.#el?.removeAttribute(MEASURE_ATTR);
		this.#el = this.#v = undefined;
	}
}

/**
 * Reports an element's size to the virtualizer, now and whenever it changes, so a list without `itemSize` can lay out
 * rows of any height. Put it on the element that sizes the row; a fixed `itemSize` ignores it.
 *
 * `getIndex` returns the item's index in the whole list and is read when a size arrives, since a row's position moves.
 * For a hand-built list only: `virtualize()` measures its rows itself. With your own `map` use `() => v.indexOf(row)`.
 *
 *   t`<div ${measure(v, getIndex)}>${todo.text}</div>`
 */
export const measure = directive(MeasureDirective);

/**
 * What `virtualize` does for a list without `itemSize`: sizes every row element after the `top` spacer, so rows need no
 * `measure`. The rows are the element children up to the bottom spacer, in slice order, which gives each one its index.
 * A row that has `measure` on it or inside it is left to that `measure`.
 *
 * @returns Stops measuring.
 */
export function measureRows(v: Virtualizer<any>, top: Element): () => void {
	const container = top.parentElement;
	if (!container) return noop;
	const stops = new Map<Element, () => void>();
	const rowElements = (): Element[] => {
		const out: Element[] = [];
		for (let e = top.nextElementSibling; e && !e.hasAttribute(SPACER_ATTR); e = e.nextElementSibling) out.push(e);
		return out;
	};
	// A late `measure` (rows committed after the first look) takes the row over: the size is then not reported here.
	const claimed = (el: Element) => el.hasAttribute(MEASURE_ATTR) || el.querySelector(`[${MEASURE_ATTR}]`) !== null;
	const indexOf = (el: Element) => {
		if (claimed(el)) return -1;
		let local = 0;
		for (let e = el.previousElementSibling; e && !e.hasAttribute(SPACER_ATTR); e = e.previousElementSibling) local++;
		return v.absoluteIndex(local);
	};
	// The first run happens before the rows are rendered, so only later ones can tell a bad row from a missing one.
	const sync = (strict: boolean) => {
		const rows = rowElements();
		const slice = v.slice as RowSource<object> | ReadableSignal<readonly unknown[]>;
		const expected = ROWS in slice ? (slice as RowSource<object>)[ROWS]().length : peekSignal(slice as ReadableSignal<readonly unknown[]>).length;
		if (rows.length !== expected) {
			// Positions would map to the wrong items, so sizes are not taken until the markup is fixed.
			if (DEV && strict) throw new Error(`std-ui virtualize(): the list has ${expected} items in view but renders ${rows.length} elements. Variable sizes need each row to render exactly one root element; wrap the row in one element, or give a fixed itemSize.`);
			return;
		}
		const live = new Set(rows);
		for (const [el, stop] of stops) {
			if (!live.has(el) || claimed(el)) {
				stop();
				stops.delete(el);
			}
		}
		for (const el of rows) {
			if (stops.has(el) || claimed(el)) continue;
			stops.set(el, v.observe(el, () => indexOf(el)));
		}
	};
	const mutations = new MutationObserver(() => sync(true));
	mutations.observe(container, { childList: true });
	sync(false);
	return () => {
		mutations.disconnect();
		for (const stop of stops.values()) stop();
		stops.clear();
	};
}
