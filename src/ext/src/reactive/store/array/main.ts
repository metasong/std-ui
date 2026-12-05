// Observable collection: `stateArray()` is the signal-tree version of an array. Each element is its
// own node (built by the supplied `makeItem`, so objects become branches and primitives leaves), and
// the list structure (which nodes, in what order) is tracked by one signal. Consequently:
//   - `list.get(options)` returns plain values; the options (`DepthOptions`) choose what it tracks:
//   - `list.get()` re-runs only on whole replacement via `set()`;
//   - `list.get({ structure: true })` also re-runs when items are added/removed/reordered;
//   - `list.get({ depth: 1 })` also re-runs when a leaf item is set; `{ depth: 'all' }` on structure OR any item's value change;
//   - `list.at(i)?.get()` only re-runs when that element changes (or the element at `i` is replaced).
//
// `filter()`, `toSorted()` and `map()` return a read-only array of the same kind, derived from this one: it keeps the
// source's nodes (a subset, reordered) or, for `map`, one computed leaf per source node, so row identity survives.

import { CHANGES, computed, markSignal, ROWS, RowOpType, state, type Computed, type DepthAware, type DepthOptions, type RowChangeReader, type RowSource, type State } from '@std-ui/core';
import { ChangeLog } from './change-log.js';
import {
	addWith,
	assertAcyclic,
	assertNotNode,
	depthRead,
	inheritExtensions,
	markTreeNode,
	readValue,
	type Extendable,
	type ItemNode,
} from '../node.js';
import { DEV } from '../../../dev/flag.js';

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

export interface StateArrayOptions<T> {
	/**
	 * Identity of an item. With it, `set()` / `update()` match new values to existing nodes by key instead of by
	 * position: a match keeps its node (and gets the new value), a new key makes a node, a missing key drops one, and
	 * the nodes follow the new order. So a sorted or refetched array keeps each item's node, and `map()` keeps its DOM.
	 * Keys must be unique; a duplicate throws. Without it, nodes are reused by index.
	 */
	key?: (value: T) => unknown;
}

/** The node list a read side follows: a `State` (edited in place) for a `stateArray`, a `Computed` for a derived one. */
interface NodeList<N> {
	get(): readonly N[];
	peek(): readonly N[];
}

/**
 * Builds the read side shared by a `stateArray` and every array derived from one: the reads, `length`, `at`, rows for
 * `map()`, and `filter` / `toSorted` / `map`. `self` is the raw computed that carries the members; `wrap` makes the
 * object users hold (it adds `array[i]`).
 */
function readSide<T, N extends ReadNode<T>>(nodes: NodeList<N>) {
	const deep = computed(() => nodes.get().map((n) => readValue(n)));
	// Mutators edit the node array in place and only `set()` swaps in a new one, so with `Object.is`
	// cutoff `instance` notifies on replacement only, like a plain `state(array)`. `instance` is also the node
	// itself (`self`): a real `Computed`, so `watchSignal()` can watch it directly (through `markSignal(proxy, self)`).
	const instance = computed(() => nodes.get());
	const instanceGet = instance.get; // the polyfill's own `get`, before the override below
	// Every read returns the same plain values; they differ only in what they subscribe to.
	const self = instance as unknown as ReadonlyStateArray<T, N>;
	self.get = depthRead(() => void instanceGet.call(instance), deep, () => nodes.get(), (list, read) => list.map((n) => read(n)) as T[]);
	markTreeNode(self);
	self.peek = () => nodes.peek().map((n) => n.peek());

	// Tracked length. Use a computed rather than reading `nodes()` directly: `nodes` is created with
	// `equals: () => false` (notifies on every mutation, even same-size ones like `set()` or in-place
	// replacement), whereas a computed only notifies dependents when the length value actually changes.
	// It also satisfies the `Computed<number>` type on the interface.
	Object.defineProperty(self, 'length', { value: computed(() => nodes.get().length) });

	// One cached computed per requested index: dependents only re-run when the node at that index
	// actually changes (default `Object.is` equality), not on every structural edit.
	// NOTE: negative indices are deliberately NOT normalized to positive ones. `-1` means "the last
	// slot", which moves as the length changes, so it must be keyed separately from the positive
	// index it happens to resolve to right now (`at(-1)` and `at(2)` on a 3-item list are different
	// computeds). Normalizing would need an untracked length (stale) or a tracked one (defeats the cache).
	const atCache = new Map<number, Computed<N | undefined>>();
	self.at = (index) => {
		let c = atCache.get(index);
		if (!c) {
			c = computed(() => {
				const list = nodes.get();
				return list[index < 0 ? list.length + index : index];
			});
			atCache.set(index, c);
		}
		return c.get();
	};
	// The live array: `map()` copies it. Tracked on structure only, since each item's value lives in its own node.
	(self as { [ROWS]: () => readonly N[] })[ROWS] = () => nodes.get();

	// Each derived array computes a fresh node array, so its dependents are notified on every recompute. A derived one
	// reads items through `readValue`, so it re-runs on a change to an item it filters or sorts by.
	self.filter = (pred) => derive<T, N>(() => nodes.get().filter((n, i) => pred(readValue(n), i)));
	self.toSorted = (compare) => derive<T, N>(() => [...nodes.get()].sort((a, b) => compare(readValue(a), readValue(b))));
	self.map = <U>(fn: (value: T) => U) => {
		// A leaf per source node, kept for as long as the node is, so a mapped row keeps its identity.
		const leaves = new WeakMap<N, Computed<U>>();
		return derive<U, Computed<U>>(() =>
			nodes.get().map((n) => {
				let leaf = leaves.get(n);
				if (!leaf) leaves.set(n, (leaf = computed(() => fn(readValue(n)))));
				return leaf;
			}),
		);
	};

	const isIndex = (key: string | symbol): key is string =>
		typeof key === 'string' && /^(0|[1-9]\d*)$/.test(key);
	const wrap = (): ReadonlyStateArray<T, N> =>
		new Proxy(self, {
			get: (target, key, receiver) => // key can be number or any string or symbol
				isIndex(key) ? nodes.peek()[Number(key)] : Reflect.get(target, key, receiver),
			has: (target, key) => // `1 in array` is true when that index exists
				isIndex(key) ? Number(key) < nodes.peek().length : Reflect.has(target, key),
			// Not a `Computed` to `instanceof`: the proxy fails the polyfill's brand check, so it must not look like one.
			getPrototypeOf: () => Object.prototype,
		});
	return { self, instance, wrap };
}

/** A read-only array whose nodes come from `pick`, a computed over its source's nodes. */
function derive<T, N extends ReadNode<T>>(pick: () => readonly N[]): ReadonlyStateArray<T, N> {
	const list = computed(pick);
	const { self, instance, wrap } = readSide<T, N>(list);
	markSignal(self, instance); // the proxy reads this brand through to `self`; the raw computed is what a Watcher takes
	return wrap();
}

export function stateArray<T, N extends ItemNode<T> = ItemNode<T>>(
	initial: readonly T[],
	makeItem: (value: T) => N,
	options: StateArrayOptions<T> = {},
): StateArray<T, N> {
	const keyOf = options.key;
	const duplicate = (k: unknown): never => {
		throw new TypeError(DEV ? `stateArray: duplicate key ${String(k)}; keys must be unique` : 'stateArray: duplicate key');
	};
	/** Throws if a key of `values` repeats, or is already in `taken`. */
	const assertUnique = (values: readonly T[], taken: Set<unknown> = new Set()): void => {
		if (!keyOf) return;
		for (const v of values) {
			const k = keyOf(v);
			if (taken.has(k)) duplicate(k);
			taken.add(k);
		}
	};
	const nodes: State<N[]> = state(initial.map(makeItem), { equals: () => false });
	let proxy: StateArray<T, N>; // the node users hold; assigned at the end
	/** Builds an item for a later insert (a node inside `value` is adopted), rejecting a cycle. */
	const make = (value: T): N => {
		const node = makeItem(value);
		assertAcyclic(proxy, node);
		inheritExtensions(proxy, node);
		return node;
	};
	const read = readSide<T, N>(nodes);
	const self = read.self as unknown as StateArray<T, N>;
	// Made by the first reader, so an array no `map` follows never builds a log, nor the op objects `log?.record(...)` takes.
	let changeLog: ChangeLog<N> | undefined;
	// The tracked read is `nodes`, which notifies on every edit, so the log needs no signal of its own.
	(self as { [CHANGES]?: () => RowChangeReader<N> })[CHANGES] = () =>
		(changeLog ??= new ChangeLog<N>(() => nodes.peek().length)).reader(() => void nodes.get());

	/** In-place structural edit; `peek` avoids tracking when mutators run inside effects. */
	const mutate = <R>(fn: (list: N[]) => R): R => {
		const list = nodes.peek();
		const result = fn(list);
		nodes.set(list);
		return result;
	};

	self.set = (values) => {
		const prev = nodes.peek();
		changeLog?.record({ type: RowOpType.Reset });
		if (keyOf) {
			assertUnique(values);
			const byKey = new Map<unknown, N>();
			for (const n of prev) byKey.set(keyOf(n.peek()), n);
			// Validate first so a rejected value leaves earlier items unwritten.
			values.forEach((v) => byKey.has(keyOf(v)) && assertNotNode(v));
			nodes.set(values.map((v) => {
				const node = byKey.get(keyOf(v));
				if (!node) return make(v);
				node.set(v);
				return node;
			}));
			return;
		}
		// Validate first so a rejected value leaves earlier items unwritten.
		values.forEach((v, i) => i < prev.length && assertNotNode(v));
		nodes.set(values.map((v, i) => (i < prev.length ? (prev[i].set(v), prev[i]) : make(v))));
	};
	self.update = (fn) => {
		self.set(fn(self.peek()));
		return self.peek();
	};

	/** Keys of the current items, except those in `[from, from + count)`, which are about to be removed. */
	const keysKept = (list: readonly N[], from = 0, count = 0): Set<unknown> =>
		new Set(list.filter((_, i) => i < from || i >= from + count).map((n) => keyOf!(n.peek())));

	self.push = (...values) => mutate((l) => {
		if (keyOf) assertUnique(values, keysKept(l));
		const made = values.map(make);
		const index = l.length;
		if (made.length) changeLog?.record({ type: RowOpType.Insert, index, items: made });
		return l.push(...made);
	});
	self.unshift = (...values) => mutate((l) => {
		if (keyOf) assertUnique(values, keysKept(l));
		const made = values.map(make);
		if (made.length) changeLog?.record({ type: RowOpType.Insert, index: 0, items: made });
		return l.unshift(...made);
	});
	self.pop = () => mutate((l) => {
		const node = l.pop();
		if (node) changeLog?.record({ type: RowOpType.Remove, index: l.length, items: [node] });
		return node?.peek();
	});
	self.shift = () => mutate((l) => {
		const node = l.shift();
		if (node) changeLog?.record({ type: RowOpType.Remove, index: 0, items: [node] });
		return node?.peek();
	});
	self.splice = (start, deleteCount, ...values) =>
		mutate((l) => {
			const from = start < 0 ? Math.max(l.length + start, 0) : Math.min(start, l.length);
			if (keyOf) {
				const count = Math.min(Math.max(deleteCount ?? l.length, 0), l.length - from);
				assertUnique(values, keysKept(l, from, count));
			}
			const made = values.map(make);
			const removed = l.splice(start, deleteCount ?? l.length, ...made);
			if (removed.length) changeLog?.record({ type: RowOpType.Remove, index: from, items: removed });
			if (made.length) changeLog?.record({ type: RowOpType.Insert, index: from, items: made });
			return removed.map((n) => n.peek());
		});
	self.remove = (index) => {
		if (index < 0 || index >= nodes.peek().length) return false;
		mutate((l) => {
			const removed = l.splice(index, 1);
			changeLog?.record({ type: RowOpType.Remove, index, items: removed });
		});
		return true;
	};
	self.move = (from, to, count = 1) => {
		const length = nodes.peek().length;
		if (count < 1 || from < 0 || from + count > length || to < 0 || to > length - count) return false;
		if (from === to) return true;
		mutate((l) => {
			l.splice(to, 0, ...l.splice(from, count));
			changeLog?.record({ type: RowOpType.Move, from, to, count });
		});
		return true;
	};
	self.clear = () => {
		if (nodes.peek().length) {
			mutate((l) => {
				const removed = l.slice();
				l.length = 0;
				changeLog?.record({ type: RowOpType.Remove, index: 0, items: removed });
			});
		}
	};

	addWith(self);
	markSignal(self, read.instance); // the proxy reads this brand through to `self`; the raw computed is what a Watcher takes

	proxy = read.wrap() as StateArray<T, N>;
	return proxy;
}
