import { assertChildPart, Directive, directive, map, noChange, ROWS, type DirectivePart, type DirectiveResult, type PartInfo, type ReadableSignal, type RowSource } from '@std-ui/core';
import type { SlicedRows } from '../slice.js';
import { Spacers } from './spacers.js';
import type { Virtualizer } from '../virtualizer.js';

/**
 * Renders one row. Must return exactly one root element when the virtualizer measures (no `itemSize`).
 * `item` is the list item; `getIndex()` is its index in the whole list, read lazily because rows move on edits.
 * The public overloads of `virtualize` type `item`; this is the shared, loose form.
 */
type Row = (item: any, getIndex: () => number) => unknown;

function build(v: Virtualizer<any>, row: Row, parent: Element | null): unknown {
	const slice = v.slice as RowSource<object> | ReadableSignal<readonly unknown[]>;
	// A row source gives `map` no index and its rows move, so `index` looks the row up when asked; a signal of an array
	// is keyed by position, where `local` is the place in the slice.
	const rows =
		ROWS in slice
			? map(slice, (item) => row(item, () => v.indexOf(item)))
			: map(slice, (item, local) => row(item, () => v.absoluteIndex(local)));
	return Spacers.of(v).wrap(rows, parent);
}

class VirtualizeDirective extends Directive {
	#v: Virtualizer<any> | undefined;
	readonly #anchor: Comment;

	constructor(partInfo: PartInfo) {
		super(partInfo);
		assertChildPart(partInfo, 'virtualize');
		this.#anchor = partInfo.anchor;
	}

	// A host re-render passes a new `row` closure every time; re-running every row for it is wasted work.
	override update(_part: DirectivePart, v: Virtualizer<any>, row: Row) {
		if (v === this.#v) return noChange;
		this.#v = v;
		return build(v, row, this.#anchor.parentElement);
	}
}

const virtualizeDirective = directive(VirtualizeDirective);

/**
 * Renders only the rows in the virtualizer's window, between two spacers that stand in for the rows left out, so a long
 * list stays cheap. It is `map` of `v.slice` plus the spacers; for anything it does not fit, compose `v.padTop`,
 * `v.padBottom` and `map(v.slice, ...)` yourself.
 *
 * Put it directly in the scrolling layout container (`display: grid` / `flex`; its `gap` is read from the CSS); the
 * container is found from the spacers. `row` gets the item and `getIndex()`, its index in the whole list. The spacers
 * are `div`s, `li`s in a `ul` or `ol`, and in a `<tbody>` `<tr><td colspan>` rows, with the column count read from the
 * header row (development builds throw when there is none).
 *
 * Without `itemSize` it also measures the rows, which must each render exactly one root element (development builds
 * throw otherwise). A row that has `measure` on it or inside it is left to that `measure`.
 *
 * A directive: a host re-render keeps the rows and ignores a new `row` closure, so only the first one is used. Read
 * signals inside `row`, not in the render function around it, or the value is frozen. Changing `v` rebuilds the list.
 *
 *   t`<div class="grid">${virtualize(v, todo => t`<div>${todo.text}</div>`)}</div>`
 */
export function virtualize<R extends object>(v: Virtualizer<SlicedRows<R>>, row: (item: R, getIndex: () => number) => unknown): DirectiveResult;
export function virtualize<T>(v: Virtualizer<ReadableSignal<readonly T[]>>, row: (item: T, getIndex: () => number) => unknown): DirectiveResult;
export function virtualize(v: Virtualizer<any>, row: Row): DirectiveResult {
	return virtualizeDirective(v, row);
}
