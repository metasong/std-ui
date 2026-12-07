// The keyed side of `stateArray` (see `main.ts`): the key checks `set` / `push` / `splice` share, and `byKey`,
// `upsert`, `upsertMany`, `removeKey`, `removeKeys` (the members of `KeyedStateArray`).
import { computed, RowOpType, type Computed, type State } from '@std-ui/core';
import { DEV } from '../../../dev/flag.js';
import { assertNotNode, type ItemNode } from '../node.js';
import type { ChangeLog } from './change-log.js';
import type { KeyedStateArray } from './types.js';

export type KeyOf<T> = (value: T) => unknown;

const duplicate = (k: unknown): never => {
	throw new TypeError(DEV ? `stateArray: duplicate key ${String(k)}; keys must be unique` : 'stateArray: duplicate key');
};

/** Throws if a key of `values` repeats, or is already in `taken`. Does nothing without a `keyOf`. */
export function assertUnique<T>(keyOf: KeyOf<T> | undefined, values: readonly T[], taken: Set<unknown> = new Set()): void {
	if (!keyOf) return;
	for (const v of values) {
		const k = keyOf(v);
		if (taken.has(k)) duplicate(k);
		taken.add(k);
	}
}

/** Keys of the current items, except those in `[from, from + count)`, which are about to be removed. */
export function keysKept<T>(keyOf: KeyOf<T>, list: readonly { peek(): T }[], from = 0, count = 0): Set<unknown> {
	return new Set(list.filter((_, i) => i < from || i >= from + count).map((n) => keyOf(n.peek())));
}

/** What the keyed members need from the array they are added to. */
export interface KeyedParts<T, N> {
	nodes: State<N[]>;
	keyOf: KeyOf<T> | undefined;
	/** Builds an item node for an insert. */
	make(value: T): N;
	/** In-place structural edit that notifies the array's readers. */
	mutate<R>(fn: (list: N[]) => R): R;
	/** The edit log for `map()`, if one is being followed. */
	log(): ChangeLog<N> | undefined;
}

export function keyedAccess<T, N extends ItemNode<T>>({ nodes, keyOf, make, mutate, log }: KeyedParts<T, N>) {
	// Key -> node, rebuilt on the first keyed read after any change to the node list (dropped before each notification).
	let index: Map<unknown, N> | undefined;
	const getIndex = (): Map<unknown, N> => (index ??= new Map(nodes.peek().map((n) => [keyOf!(n.peek()), n])));
	const needKey = (): void => {
		if (!keyOf) throw new TypeError(DEV ? 'stateArray: byKey, upsert and removeKey need a `key` option' : 'stateArray: no key');
	};

	return {
		/** To be called right before the node list is written. */
		invalidate(): void {
			index = undefined;
		},
		/** Adds the keyed members to `self`. */
		install(self: KeyedStateArray<T, N>): void {
			// One cached computed per requested key, like `at(i)`: dependents re-run only when the node under that key changes.
			const keyCache = new Map<unknown, Computed<N | undefined>>();
			self.byKey = (key) => {
				needKey();
				let c = keyCache.get(key);
				if (!c) {
					c = computed(() => {
						nodes.get();
						return getIndex().get(key);
					});
					keyCache.set(key, c);
				}
				return c.get();
			};
			self.getByKey = (key) => self.byKey(key)?.get();
			self.peekByKey = (key) => {
				needKey();
				return getIndex().get(key)?.peek();
			};
			// Tracked like `byKey`: re-runs only when the key appears or goes.
			self.hasKey = (key) => self.byKey(key) !== undefined;
			self.peekHasKey = (key) => {
				needKey();
				return getIndex().has(key);
			};
			self.upsertMany = (values) => {
				needKey();
				assertUnique(keyOf, values);
				const known = getIndex();
				// Validate first so a rejected value leaves earlier items unwritten.
				for (const v of values) if (known.has(keyOf!(v))) assertNotNode(v);
				const fresh: N[] = [];
				for (const v of values) {
					const node = known.get(keyOf!(v));
					if (node) node.set(v);
					else fresh.push(make(v));
				}
				if (!fresh.length) return;
				mutate((l) => {
					log()?.record({ type: RowOpType.Insert, index: l.length, items: fresh });
					l.push(...fresh);
				});
			};
			self.upsert = (value) => {
				needKey();
				self.upsertMany([value]);
				return getIndex().get(keyOf!(value))!;
			};
			self.removeKeys = (keys) => {
				needKey();
				const known = getIndex();
				const gone = new Set<N>();
				for (const k of keys) {
					const n = known.get(k);
					if (n) gone.add(n);
				}
				if (!gone.size) return 0;
				mutate((l) => {
					// From the end, so every recorded index is still right when the next one is removed.
					for (let i = l.length - 1; i >= 0; i--) {
						if (!gone.has(l[i])) continue;
						const removed = l.splice(i, 1); // not inside `record(...)`: `?.` skips its arguments when there is no log
						log()?.record({ type: RowOpType.Remove, index: i, items: removed });
					}
				});
				return gone.size;
			};
			self.removeKey = (key) => self.removeKeys([key]) > 0;
		},
	};
}
