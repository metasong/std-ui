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
//
// Files: `types.ts` (the interfaces), `read-side.ts` (reads, `at`, `filter` / `toSorted` / `map`, shared with derived
// arrays), `keyed.ts` (`byKey`, `upsert`, ... and the key checks), this file (the editable array and its mutators).

import { CHANGES, markSignal, RowOpType, state, type RowChangeReader, type State } from '@std-ui/core';
import { addWith, assertAcyclic, assertNotNode, inheritExtensions, type ItemNode } from '../node.js';
import { ChangeLog } from './change-log.js';
import { assertUnique, keyedAccess, keysKept } from './keyed.js';
import { readSide } from './read-side.js';
import type { KeyedStateArray, StateArray, StateArrayOptions } from './types.js';

export function stateArray<T, N extends ItemNode<T> = ItemNode<T>>(
	initial: readonly T[],
	makeItem: (value: T) => N,
	options: StateArrayOptions<T> & { readonly key: (value: T) => unknown },
): KeyedStateArray<T, N>;
export function stateArray<T, N extends ItemNode<T> = ItemNode<T>>(
	initial: readonly T[],
	makeItem: (value: T) => N,
	options?: StateArrayOptions<T>,
): StateArray<T, N>;
export function stateArray<T, N extends ItemNode<T> = ItemNode<T>>(
	initial: readonly T[],
	makeItem: (value: T) => N,
	options: StateArrayOptions<T> = {},
): KeyedStateArray<T, N> {
	// Without a `key` the keyed methods exist but throw; the overloads above only show them with one.
	const keyOf = options.key;
	const nodes: State<N[]> = state(initial.map(makeItem), { equals: () => false });
	let proxy: KeyedStateArray<T, N>; // the node users hold; assigned at the end
	/** Builds an item for a later insert (a node inside `value` is adopted), rejecting a cycle. */
	const make = (value: T): N => {
		const node = makeItem(value);
		assertAcyclic(proxy, node);
		inheritExtensions(proxy, node);
		return node;
	};
	// Made by the first reader, so an array no `map` follows never builds a log, nor the op objects `log?.record(...)` takes.
	let changeLog: ChangeLog<N> | undefined;
	const keyed = keyedAccess<T, N>({ nodes, keyOf, make: (v) => make(v), mutate: (fn) => mutate(fn), log: () => changeLog });
	/** The one place that writes the node list: the key index is dropped before readers are notified. */
	const commit = (list: N[]): void => {
		keyed.invalidate();
		nodes.set(list);
	};

	const read = readSide<T, N>(nodes);
	const self = read.self as unknown as KeyedStateArray<T, N>;
	// The tracked read is `nodes`, which notifies on every edit, so the log needs no signal of its own.
	(self as { [CHANGES]?: () => RowChangeReader<N> })[CHANGES] = () =>
		(changeLog ??= new ChangeLog<N>(() => nodes.peek().length)).reader(() => void nodes.get());

	/** In-place structural edit; `peek` avoids tracking when mutators run inside effects. */
	const mutate = <R>(fn: (list: N[]) => R): R => {
		const list = nodes.peek();
		const result = fn(list);
		commit(list);
		return result;
	};

	self.set = (values) => {
		const prev = nodes.peek();
		changeLog?.record({ type: RowOpType.Reset });
		if (keyOf) {
			assertUnique(keyOf, values);
			const byKey = new Map<unknown, N>();
			for (const n of prev) byKey.set(keyOf(n.peek()), n);
			// Validate first so a rejected value leaves earlier items unwritten.
			values.forEach((v) => byKey.has(keyOf(v)) && assertNotNode(v));
			commit(values.map((v) => {
				const node = byKey.get(keyOf(v));
				if (!node) return make(v);
				node.set(v);
				return node;
			}));
			return;
		}
		// Validate first so a rejected value leaves earlier items unwritten.
		values.forEach((v, i) => i < prev.length && assertNotNode(v));
		commit(values.map((v, i) => (i < prev.length ? (prev[i].set(v), prev[i]) : make(v))));
	};
	self.update = (fn) => {
		self.set(fn(self.peek()));
		return self.peek();
	};

	self.push = (...values) => mutate((l) => {
		if (keyOf) assertUnique(keyOf, values, keysKept(keyOf, l));
		const made = values.map(make);
		const index = l.length;
		if (made.length) changeLog?.record({ type: RowOpType.Insert, index, items: made });
		return l.push(...made);
	});
	self.unshift = (...values) => mutate((l) => {
		if (keyOf) assertUnique(keyOf, values, keysKept(keyOf, l));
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
				assertUnique(keyOf, values, keysKept(keyOf, l, from, count));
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

	keyed.install(self);

	addWith(self);
	markSignal(self, read.instance); // the proxy reads this brand through to `self`; the raw computed is what a Watcher takes

	proxy = read.wrap() as KeyedStateArray<T, N>;
	return proxy;
}
