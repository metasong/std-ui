import type { ReadableSignal } from '../../../../../reactive/signal/index.js';

/** Marks a collection `map` can follow row by row, see `RowSource`. `Symbol.for` so two copies of core still agree. */
export const ROWS: unique symbol = Symbol.for('std-ui.rows');

/**
 * A collection whose rows are objects with their own identity (a `stateArray` of nodes). `map` keys each row by its
 * object, so a reorder moves DOM instead of rewriting it, and a row updates through its own signals.
 *
 * - The call is a tracked read of the structure only (add, remove, reorder), never of a row's value.
 * - The result holds distinct objects, in order. The same object across calls is the same row.
 * - It may return one array mutated in place, so a caller must copy what it keeps.
 */
export interface RowSource<R extends object> {
	[ROWS](): readonly R[];
}

/**
 * Makes a derived list of row objects a RowSource, so map keys its rows by object. Use it for a filtered or sorted view
 * of a stateArray's nodes (computed(() => list[ROWS]().filter(...))). Create it once, as a field: a new one on every
 * 	emplate() run makes map rebuild its rows each time.
 */
export function rows<R extends object>(source: ReadableSignal<readonly R[]>): RowSource<R> {
	return { [ROWS]: () => source.get() };
}
