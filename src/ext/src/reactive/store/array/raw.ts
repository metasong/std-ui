// A list whose items are bare values, built by `store(list, { depth: 0, structure: true })`: no node per item, so
// `list.at(i)` / `list[i]` are the values themselves and any edit notifies the list.
//
// With a `key`, the items must be distinct objects: the list is then a `RowSource`. `map()` keys each row by its
// object, and `set()` reports a same-key new object as a `Replace` edit so the row keeps its DOM. Without `key` it has no `[ROWS]`, and `map()` follows it by position;
// either way it reports its edits (`[CHANGES]`), so `map()` redoes only the rows an edit touches.

import {
	CHANGES,
	computed,
	markSignal,
	ROWS,
	RowOpType,
	state,
	type Computed,
	type DepthAware,
	type DepthOptions,
	type RowChangeReader,
	type State,
} from '@std-ui/core';
import { DEV } from '../../../dev/flag.js';
import { addWith, assertNotNode, depthRead, markTreeNode, RAW, type Extendable } from '../node.js';
import { ChangeLog } from './change-log.js';
import { diffByKey } from './key-diff.js';

export interface RawArrayOptions<T> {
	/**
	 * Identity of an item. Keys must be unique (a write that repeats one throws), items must be objects, and the list
	 * becomes a `map()` row source. `set()` matches items by key: a row whose key stays keeps its DOM, and when its item
	 * is a new object the row is rendered again in place. The values are bare, so only that re-render shows a change.
	 */
	readonly key?: (item: T) => unknown;
}

export interface RawArray<T> extends Extendable, DepthAware<T[]> {
	/** A copy of the values. No options: tracks `set()` only. Any `structure` / `depth` read also tracks every edit. */
	get(options?: DepthOptions): T[];
	peek(): T[];
	readonly length: Computed<number>;
	/** Tracked: re-runs when the value at `index` changes. Negative counts from the end. */
	at(index: number): T | undefined;
	/** Untracked bare value. */
	readonly [index: number]: T | undefined;
	set(values: readonly T[]): void;
	update(fn: (values: T[]) => readonly T[]): T[];
	push(...values: T[]): number;
	pop(): T | undefined;
	shift(): T | undefined;
	unshift(...values: T[]): number;
	splice(start: number, deleteCount?: number, ...values: T[]): T[];
	remove(index: number): boolean;
	move(from: number, to: number, count?: number): boolean;
	clear(): void;
}

const isIndex = (key: string | symbol): key is string => typeof key === 'string' && /^(0|[1-9]\d*)$/.test(key);

export function rawArray<T>(initial: readonly T[], options: RawArrayOptions<T> = {}): RawArray<T> {
	const keyOf = options.key;
	const fail = (message: string): never => {
		throw new TypeError(DEV ? `rawArray: ${message}` : 'rawArray: invalid item');
	};
	/** Throws unless every value may be stored: no node, and with a `key` an object whose key is new (not in `taken`). */
	const assertItems = (values: readonly T[], taken: Set<unknown> = new Set()): void => {
		for (const v of values) {
			assertNotNode(v);
			if (!keyOf) continue;
			if (typeof v !== 'object' || v === null) fail(`an item must be an object when a key is given, got ${typeof v}`);
			const k = keyOf(v);
			if (taken.has(k)) fail(`duplicate key ${String(k)}; keys must be unique`);
			taken.add(k);
		}
	};
	assertItems(initial);

	// Edited in place; `set()` swaps in a new array, so `instance` (`Object.is` cutoff) notifies on replacement only.
	const items: State<T[]> = state([...initial], { equals: () => false });
	const snapshot = computed(() => [...items.get()]);
	const instance = computed(() => items.get());
	const instanceGet = instance.get; // the polyfill's own `get`, before the override below
	const self = instance as unknown as RawArray<T>;
	self.get = depthRead(() => void instanceGet.call(instance), snapshot, () => items.get(), (list) => [...list]);
	self.peek = () => [...items.peek()];
	Object.defineProperty(self, 'length', { value: computed(() => items.get().length) });

	// Not normalized for a negative index: `-1` is the last slot, which moves as the list changes.
	const atCache = new Map<number, Computed<T | undefined>>();
	self.at = (index) => {
		let c = atCache.get(index);
		if (!c) {
			c = computed(() => {
				const list = items.get();
				return list[index < 0 ? list.length + index : index];
			});
			atCache.set(index, c);
		}
		return c.get();
	};

	// Made by the first `map` reader, so a list nobody follows never logs. `items` notifies on every edit.
	let changeLog: ChangeLog<T> | undefined;
	const rows = self as unknown as { [ROWS]?: () => readonly T[]; [CHANGES]: () => RowChangeReader<T> };
	rows[CHANGES] = () => (changeLog ??= new ChangeLog<T>(() => items.peek().length)).reader(() => void items.get());
	if (keyOf) rows[ROWS] = () => items.get();

	/** Edits the list in place and notifies. Validate before calling: a rejected value must leave the list untouched. */
	const edit = <R>(fn: (list: T[]) => R): R => {
		const list = items.peek();
		const result = fn(list);
		items.set(list);
		return result;
	};
	/** Keys of the current items, except those in `[from, from + count)`, which are about to be removed. */
	const keysKept = (list: readonly T[], from = 0, count = 0): Set<unknown> =>
		keyOf ? new Set(list.filter((_, i) => i < from || i >= from + count).map((v) => keyOf(v))) : new Set();

	self.set = (values) => {
		assertItems(values);
		const ops = keyOf && changeLog?.active ? diffByKey(items.peek(), values, keyOf) : null;
		if (ops) for (const op of ops) changeLog!.record(op);
		else changeLog?.record({ type: RowOpType.Reset });
		items.set([...values]);
	};
	self.update = (fn) => {
		self.set(fn(self.peek()));
		return self.peek();
	};
	self.push = (...values) => {
		assertItems(values, keysKept(items.peek()));
		return edit((l) => {
			if (values.length) changeLog?.record({ type: RowOpType.Insert, index: l.length, items: values });
			return l.push(...values);
		});
	};
	self.unshift = (...values) => {
		assertItems(values, keysKept(items.peek()));
		return edit((l) => {
			if (values.length) changeLog?.record({ type: RowOpType.Insert, index: 0, items: values });
			return l.unshift(...values);
		});
	};
	self.pop = () =>
		edit((l) => {
			const had = l.length > 0;
			const item = l.pop();
			if (had) changeLog?.record({ type: RowOpType.Remove, index: l.length, items: [item as T] });
			return item;
		});
	self.shift = () =>
		edit((l) => {
			const had = l.length > 0;
			const item = l.shift();
			if (had) changeLog?.record({ type: RowOpType.Remove, index: 0, items: [item as T] });
			return item;
		});
	self.splice = (start, deleteCount, ...values) => {
		const list = items.peek();
		const from = start < 0 ? Math.max(list.length + start, 0) : Math.min(start, list.length);
		const count = Math.min(Math.max(deleteCount ?? list.length, 0), list.length - from);
		assertItems(values, keysKept(list, from, count));
		return edit((l) => {
			const removed = l.splice(start, deleteCount ?? l.length, ...values);
			// Same keys in place keep their rows, as `set()` does.
			if (keyOf && removed.length && removed.length === values.length && removed.every((r, k) => keyOf(r) === keyOf(values[k]))) {
				changeLog?.record({ type: RowOpType.Replace, index: from, items: values, replaced: removed });
				return removed;
			}
			if (removed.length) changeLog?.record({ type: RowOpType.Remove, index: from, items: removed });
			if (values.length) changeLog?.record({ type: RowOpType.Insert, index: from, items: values });
			return removed;
		});
	};
	self.remove = (index) => {
		if (!(index >= 0 && index < items.peek().length)) return false;
		edit((l) => {
			const removed = l.splice(index, 1);
			changeLog?.record({ type: RowOpType.Remove, index, items: removed });
		});
		return true;
	};
	self.move = (from, to, count = 1) => {
		const length = items.peek().length;
		if (count < 1 || from < 0 || from + count > length || to < 0 || to > length - count) return false;
		if (from === to) return true;
		edit((l) => {
			l.splice(to, 0, ...l.splice(from, count));
			changeLog?.record({ type: RowOpType.Move, from, to, count });
		});
		return true;
	};
	self.clear = () => {
		if (!items.peek().length) return;
		edit((l) => {
			const removed = l.slice();
			l.length = 0;
			changeLog?.record({ type: RowOpType.Remove, index: 0, items: removed });
		});
	};

	addWith(self);
	markTreeNode(self);
	(self as { [RAW]?: true })[RAW] = true;
	markSignal(self, instance); // the proxy reads this brand through to `self`; the raw computed is what a Watcher takes

	return new Proxy(self, {
		get: (target, key, receiver) => (isIndex(key) ? items.peek()[Number(key)] : Reflect.get(target, key, receiver)),
		has: (target, key) => (isIndex(key) ? Number(key) < items.peek().length : Reflect.has(target, key)),
		// Not a `Computed` to `instanceof`: the proxy fails the polyfill's brand check, so it must not look like one.
		getPrototypeOf: () => Object.prototype,
	});
}
