// Types of stateArray (see main.ts): the read side every array has, the editable StateArray, the keyed variant and
// the options.
import type { Computed, DepthAware, DepthOptions, RowSource } from '@std-ui/core';
import type { Extendable, ItemNode } from '../node.js';
/** What a read-only array needs from each node: a value to read. */
export interface ReadNode<T> {
	get(): T;
	peek(): T;
}

/** The read side of a `StateArray`, which is also all a derived array (`filter`, `toSorted`, `map`) has. */
export interface ReadonlyStateArray<T, N extends ReadNode<T> = ReadNode<T>> extends RowSource<N>, DepthAware<T[]> {
	/**
	 * Reads the plain values and tracks what `options` ask for (see `DepthOptions`; the value is the same at every depth):
	 * - none (`get()`): whole replacement via `set()` / `update()` only, like a plain `state(array)`. It misses a
	 *   `push` or `splice`;
	 * - `{ structure: true }`: also structure (items added, removed, moved, or the contents set), even when the length
	 *   is the same;
	 * - `{ depth: 1 }`: also the value of each leaf item, since `list[i].set(v)` replaces the item at `i`. An item that is
	 *   itself an object or array is not tracked inside, unless `structure` also asks for which members it has;
	 * - `{ depth: n }`: also descends `n - 1` levels into container items; `{ depth: 'all' }` is every level.
	 */
	get(options?: DepthOptions): T[];
	/** Tracked length. */
	readonly length: Computed<number>;
	/**
	 * Tracked node at `index`, or `undefined` if out of range. Only notifies when the node at that
	 * index changes. Negative `index` counts from the end and is tracked separately from the positive
	 * index it currently resolves to (`-1` follows the last slot as the length changes).
	*/
	at(index: number): N | undefined;
	/**
	 * Untracked node at `index` (`array[1]`), read via `nodes.peek()`. Only non-negative integer
	 * indices; use `at()` for tracked or negative-index access.
	 */
	readonly [index: number]: N | undefined;
	/** Deep-untracked snapshot. */
	peek(): T[];

	/**
	 * A derived array of the items whose plain value passes `pred`. Items keep their nodes, so `map()` keeps the rows'
	 * DOM. `pred` runs inside a computed and reads each item's value, so a change to an item or to a signal `pred` reads
	 * re-evaluates it. It never changes this array. Create it once, as a field.
	 *
	 *   readonly open = this.todos.filter(todo => !todo.done);
	 */
	filter(pred: (value: T, index: number) => boolean): ReadonlyStateArray<T, N>;
	/** Like `filter`, for a sorted array. Does not reorder this one (like `Array#toSorted`). */
	toSorted(compare: (a: T, b: T) => number): ReadonlyStateArray<T, N>;
	/**
	 * A derived array of `fn(value)` per item, with one computed leaf per source item: the leaf for an item is kept
	 * across reorders and filters, and re-runs only when that item changes. There is no index, since a position moves.
	 *
	 *   readonly names = this.todos.map(todo => todo.text);   // ReadonlyStateArray<string>
	 */
	map<U>(fn: (value: T) => U): ReadonlyStateArray<U, Computed<U>>;
}

export interface StateArray<T, N extends ItemNode<T> = ItemNode<T>> extends Extendable, ReadonlyStateArray<T, N> {
	/**
	 * Replaces the contents. Without a `key`, existing nodes are reused by index and extras are created or dropped; with
	 * one, a value goes to the node with the same key, so nodes follow their items through a sort or a refetch (see
	 * `StateArrayOptions.key`). Map readers see it as a reset and diff the whole list.
	 * @param values The new contents. With a `key`, a key that repeats throws and nothing changes.
	 */
	set(values: T[]): void;
	/**
	 * Replaces the contents with what `fn` returns, as `set()` does.
	 * @param fn Gets the current plain values (read untracked) and returns the new contents.
	 * @returns The new plain values.
	 */
	update(fn: (prev: T[]) => T[]): T[];

	// Array-like mutators. `mutate` reads `nodes.peek()` so these do not subscribe; `nodes.set` still notifies the deep read,
	// `length`, `at`, and the structure read. `pop` / `shift` / `splice` return untracked value snapshots (`node.peek()`), not
	// tracked `node.get()` reads. Each records its edit for the `map` directives that follow the array.

	/**
	 * Adds `values` at the end, each in a new node.
	 * @param values Items to add. With a `key`, a key that repeats, or is already in the list, throws and nothing is added.
	 * @returns The new length.
	 */
	push(...values: T[]): number;
	/**
	 * Removes the last item and drops its node.
	 * @returns Its value, read untracked, or `undefined` when the list is empty.
	 */
	pop(): T | undefined;
	/**
	 * Removes the first item and drops its node; the rest move up by one.
	 * @returns Its value, read untracked, or `undefined` when the list is empty.
	 */
	shift(): T | undefined;
	/**
	 * Adds `values` at the start, each in a new node; the existing items move down. A `map` over the array reports it as
	 * one insert, so the other rows keep their DOM.
	 * @param values Items to add, in order. With a `key`, a key that repeats, or is already in the list, throws and
	 * nothing is added.
	 * @returns The new length.
	 */
	unshift(...values: T[]): number;
	/**
	 * Removes `deleteCount` items at `start` and puts `values` in their place, like `Array.prototype.splice`.
	 * @param start Index to start at; negative counts from the end, and it is clamped to the list.
	 * @param deleteCount Items to remove; all the rest when left out.
	 * @param values Items to insert at `start`, each in a new node. With a `key`, a key that repeats, or is already in
	 * the items that stay, throws and nothing changes.
	 * @returns The removed values, read untracked.
	 */
	splice(start: number, deleteCount?: number, ...values: T[]): T[];
	/**
	 * Removes the item at `index` and drops its node.
	 * @param index Position of the item; not counted from the end.
	 * @returns Whether anything was removed: false when `index` is out of range.
	 */
	remove(index: number): boolean;
	/**
	 * Moves `count` items (default 1) from `from` to `to`, an index into the list once they are taken out. Returns false
	 * when the range or target is out of bounds. A `map` over this array moves the rows' DOM instead of rewriting it.
	 * @param from Index of the first item to move.
	 * @param to Where the moved items start, in the list without them: `0` to `length - count`.
	 * @param count How many consecutive items to move. Default 1.
	 * @returns True when moved, or when `from === to` and nothing needed to move; false when out of bounds.
	 */
	move(from: number, to: number, count?: number): boolean;
	/** Removes every item and drops their nodes. A `map` over the array sees one remove of the whole list. */
	clear(): void;
}

/**
 * A `StateArray` made with a `key` option (`stateArray(..., { key })`, `store(list, { depth, key })`): items are also
 * reached and edited by key. An item's key must not change after it is added: change it by removing the item and adding
 * a new one.
 */
export interface KeyedStateArray<T, N extends ItemNode<T> = ItemNode<T>> extends StateArray<T, N> {
	/**
	 * Tracked node of the item whose key is `key`, or `undefined` while there is none. Re-runs only when the node under
	 * that key changes (the key appears, is removed, or its item is replaced by `set()` of a list without it), not for
	 * other keys and not for a value change inside the node: read the node for that. Like `at(i)`, by key.
	 */
	byKey(key: unknown): N | undefined;
	/**
	 * Tracked value of the item with that key, or `undefined`: `byKey(key)?.get()` in one step. Re-runs when the key
	 * appears or goes, or the item is replaced. For an item that is an object node read it with `byKey(key)?.get({ depth })`.
	 */
	getByKey(key: unknown): T | undefined;
	/** Untracked value of the item with that key, or `undefined`. */
	peekByKey(key: unknown): T | undefined;
	/** Whether an item has this key. Tracked like `byKey`: re-runs only when the key appears or goes. */
	hasKey(key: unknown): boolean;
	/** Untracked `hasKey`. */
	peekHasKey(key: unknown): boolean;
	/**
	 * Sets the item with `value`'s key, or appends it when there is none. An existing item keeps its node and gets the
	 * value (so it does not change the structure or the order). Returns the node.
	 */
	upsert(value: T): N;
	/**
	 * `upsert` for several values at once: existing items get their value, new ones are appended in one edit, so a
	 * structure read re-runs once. A key that repeats in `values` throws and nothing changes.
	 */
	upsertMany(values: readonly T[]): void;
	/** Removes the item with this key and drops its node. Returns whether there was one. */
	removeKey(key: unknown): boolean;
	/** Removes the items with these keys in one edit; unknown keys are ignored. Returns how many were removed. */
	removeKeys(keys: Iterable<unknown>): number;
}

export interface StateArrayOptions<T> {
	/**
	 * Identity of an item. With it, `set()` / `update()` match new values to existing nodes by key instead of by
	 * position: a match keeps its node (and gets the new value), a new key makes a node, a missing key drops one, and
	 * the nodes follow the new order. So a sorted or refetched array keeps each item's node, and `map()` keeps its DOM.
	 * Keys must be unique; a duplicate throws. Without it, nodes are reused by index.
	 */
	key?: (value: T) => unknown;
}
