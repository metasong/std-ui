import { computed, peekSignal, ROWS, rows, type ReadableSignal, type RowSource } from '@std-ui/core';
import type { ItemRange } from './virtualizer.js';

/** A sliced row source; `indexOf` is the row's index in the whole source, or -1 when it is not in the slice. */
export type SlicedRows<R extends object> = RowSource<R> & { indexOf(row: R): number };

/**
 * The items of `source` inside `range`, as a source `map` renders. A row source stays a row source, so rows keep
 * their object identity while the range slides: those still inside keep their DOM and state. `pinned` lists items
 * to render first even though they are outside the range (the sticky section headers, outermost first).
 *
 * @param source What is listed: a row source (`store(array, { key })`, `.filter()`, `.toSorted()`), keyed by row
 * object, or a signal of an array, keyed by position.
 * @param range Items to keep, `end` exclusive; usually `virtualizer.range`. Read tracked, so the slice follows it.
 * @param pinned Indices in `source`, ascending, of items to put first when they lie before `range.start`; usually
 * `virtualizer.pinned`. Leave out, or let it be empty, for none.
 * @returns A source for `map`. For a row source it also has `indexOf(row)`, the row's index in the whole source,
 * since `map` gives the row function no index.
 */
export function slice<R extends object>(source: RowSource<R>, range: ReadableSignal<ItemRange>, pinned?: ReadableSignal<readonly number[]>): SlicedRows<R>;
export function slice<T>(
	source: ReadableSignal<readonly T[] | null | undefined>,
	range: ReadableSignal<ItemRange>,
	pinned?: ReadableSignal<readonly number[]>,
): ReadableSignal<readonly T[]>;
export function slice(source: any, range: ReadableSignal<ItemRange>, pinned?: ReadableSignal<readonly number[]>): unknown {
	// The pinned indices that `part` put in front last time, for `indexOf` to subtract.
	let pins: readonly number[] = [];
	const part = <T>(all: readonly T[]): T[] => {
		const { start, end } = range.get();
		const out = all.slice(start, end);
		pins = (pinned?.get() ?? []).filter((p) => p < start && p < all.length);
		if (pins.length) out.unshift(...pins.map((p) => all[p]));
		return out;
	};
	if (typeof source === 'object' && source !== null && ROWS in source) {
		const slice = computed(() => part((source as RowSource<object>)[ROWS]()));
		return Object.assign(rows(slice), {
			indexOf: (row: object) => {
				const i = slice.peek().indexOf(row);
				if (i < 0) return -1;
				return i < pins.length ? pins[i] : peekSignal(range).start + i - pins.length;
			},
		});
	}
	return computed(() => part((source as ReadableSignal<readonly unknown[] | null | undefined>).get() ?? []));
}