import type { SignalLike } from '../../../../../reactive/signal/index.js';

/** Marks a collection `map` can follow row by row, see `RowSource`. `Symbol.for` so two copies of core still agree. */
export const ROWS: unique symbol = Symbol.for('std-ui.rows');

/** Marks a `RowSource` that can report its structural edits, see `RowChangeReader`. */
export const CHANGES: unique symbol = Symbol.for('std-ui.changes');

/**
 * A collection whose rows are objects with their own identity (a `stateArray` of nodes). `map` keys each row by its
 * object, so a reorder moves DOM instead of rewriting it, and a row updates through its own signals.
 *
 * - The call is a tracked read of the structure only (add, remove, reorder), never of a row's value.
 * - The result holds distinct objects, in order. The same object across calls is the same row.
 * - It may return one array mutated in place, so a caller must copy what it keeps.
 */
export interface RowSource<R extends object> {
	/**
	 * The whole list, a tracked read of the structure. Still required with `[CHANGES]`: `map` reads it for its first
	 * render and whenever `read()` returns `null`.
	 */
	[ROWS](): readonly R[];
	/**
	 * Optional. Lets `map` apply what changed instead of diffing the whole list. A source without it (a derived or
	 * `rows()` list) is diffed each time. Not a signal: a method that makes one reader per `map`, whose `read()` is the
	 * tracked read.
	 */
	[CHANGES]?(): RowChangeReader<R>;
}

/** Kinds of `RowOp`. Numbers, so a hot loop compares integers; a const object rather than an `enum` to stay erasable. */
export const RowOpType = {
	/** Rows were added at `index`; the rows from there on move down. */
	Insert: 0,
	/** Rows were removed starting at `index`; their DOM and effects are dropped. */
	Remove: 1,
	/** `count` rows moved from `from` to `to`; their DOM is moved, not rebuilt. */
	Move: 2,
	/** The list was replaced wholesale. It has no payload, so a reader cannot replay it and `map` diffs the whole list. */
	Reset: 3,
	/** Rows at `index` were swapped for other objects of the same identity: the DOM stays and the row function runs again. */
	Replace: 4,
} as const;

/**
 * One structural edit. Ops are applied in order, so every index is into the list as it is after the previous ops.
 * A `move` removes `count` rows at `from`, then inserts them at `to` (an index into the list without them).
 */
export type RowOp<R> =
	| { readonly type: typeof RowOpType.Insert; readonly index: number; readonly items: readonly R[] }
	| { readonly type: typeof RowOpType.Remove; readonly index: number; readonly items: readonly R[] }
	| { readonly type: typeof RowOpType.Move; readonly from: number; readonly to: number; readonly count?: number }
	| { readonly type: typeof RowOpType.Reset }
	| { readonly type: typeof RowOpType.Replace; readonly index: number; readonly items: readonly R[]; readonly replaced: readonly R[] };

/** One reader's view of a source's edits. Release it when the reader goes away, or the source keeps logging for it. */
export interface RowChangeReader<R> {
	/**
	 * Tracked read of the structure: it must read a signal that changes on every edit, or `map` never re-runs.
	 * Returns the ops since the last call (or since the reader was made), or `null` when they cannot be replayed
	 * (the list was replaced, or the reader fell too far behind): diff the whole list then.
	 */
	read(): RowOp<R>[] | null;
	/** Ends the reader so the source stops keeping edits for it. `map` calls it on disconnect and dispose; reading after it is not supported. */
	release(): void;
}

/**
 * Makes a derived list of row objects a RowSource, so map keys its rows by object. Use it for a filtered or sorted view
 * of a stateArray's nodes (computed(() => list[ROWS]().filter(...))). Create it once, as a field: a new one on every
 * 	emplate() run makes map rebuild its rows each time.
 */
export function rows<R extends object>(source: SignalLike<readonly R[]>): RowSource<R> {
	return { [ROWS]: () => source.get() };
}
