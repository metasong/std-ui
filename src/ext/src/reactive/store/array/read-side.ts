// The read side shared by stateArray and every array derived from one (ilter, 	oSorted, map).
import { computed, markSignal, ROWS, type Computed } from '@std-ui/core';
import { depthRead, markTreeNode, readValue } from '../node.js';
import type { ReadNode, ReadonlyStateArray } from './types.js';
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
export function readSide<T, N extends ReadNode<T>>(nodes: NodeList<N>) {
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
