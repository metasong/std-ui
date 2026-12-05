// Change tracking for tree nodes, kept separate from the state core: a plain `store()` has no
// `changes`; `changes(store(...))` (or `store(...).with(changes)`) adds `dirty` / `initial` /
// `reset` to the node and every descendant, including members added later, and returns the same
// tree typed with `changes` on each node.
//
// The initial value of each node is its value when `changes()` is applied (for a member added
// later: its value when it is created), so apply it before editing the state.

import { computed, peekSignal, state, type WritableSignal } from '@std-ui/core';
import { childEntries, deepEqual, EQUALS, extendTree, readValue, type ItemNode } from '../../store/node.js';
import type { ChangeTracking, WithChanges } from './interface.js';

/**
 * Adds change tracking to a store: `changes(store({ name: '' })).name.changes.dirty()`, or
 * chained: `store(...).with(check).with(changes)`. Returns the same tree (not a copy). Members
 * added later (`push`, new keys) get `changes` too. Safe to apply twice.
 */
export function changes<S extends WritableSignal>(node: S): WithChanges<S> {
	extendTree(node, attach);
	return node as unknown as WithChanges<S>;
}

/** What `changes` needs from a node: readable and writable (tree nodes and a plain `state()` both fit). */
type NodeLike<T = unknown> = WritableSignal<T> & {
	delete?: (key: string) => boolean;
	splice?: unknown;
	_?: object;
};

/** The `changes()` extension: gives one node its `changes`, with its current value as the initial value. */
function attach(node: object): void {
	const n = node as NodeLike;
	const equals = (n as { [EQUALS]?: (a: unknown, b: unknown) => boolean })[EQUALS];
	Object.defineProperty(n, 'changes', {
		value: createChangeTracking<unknown>(() => readValue(n), peekSignal(n), (base) => restore(n, base), equals),
	});
}

/**
 * The node's own write-back of an initial value, then the same value pushed to every child so each
 * level agrees on it (a child drops its own extras, and a re-created child starts from it).
 */
function restore(n: NodeLike, base: unknown): void {
	if (n._ && n.delete) {
		const target = base as Record<string, unknown>;
		for (const [key] of childEntries(n)) {
			if (!Object.prototype.hasOwnProperty.call(target, String(key))) n.delete(String(key));
		}
		n.set(target); // re-creates missing members, clears an emptied object
		for (const [key, child] of childEntries(n)) resetChild(child, target[key as string]);
	} else if (n.delete) {
		// A raw object (bare members, no `_`): `set()` only patches, so drop the keys the initial value lacks.
		const target = base as Record<string, unknown>;
		for (const key of Object.keys(peekSignal(n) as object)) {
			if (!Object.prototype.hasOwnProperty.call(target, key)) n.delete(key);
		}
		n.set(target);
	} else if (typeof n.splice === 'function') {
		const target = base as unknown[];
		n.set(target);
		for (const [i, child] of childEntries(n)) resetChild(child, target[i as number]);
	} else {
		n.set(base);
	}
}

function resetChild(child: unknown, base: unknown): void {
	(child as ItemNode<unknown>).changes?.reset(base);
}

/**
 * Builds the `dirty` / `initial` / `reset` members for a node. `read` is the tracked plain value,
 * `initial` the first initial value, and `restore` the node's own write-back of an initial value.
 * `equals` decides when the value counts as unchanged (default: `deepEqual`).
 */
function createChangeTracking<T>(
	read: () => T,
	initial: T,
	restore: (initial: T) => void,
	equals: (a: T, b: T) => boolean = deepEqual,
): ChangeTracking<T> {
	const currentInitial = state(initial);
	return {
		dirty: computed(() => !equals(read(), currentInitial.get())),
		initial: computed(() => currentInitial.get()),
		reset: (...args: [T?]) => {
			if (args.length) currentInitial.set(args[0] as T);
			restore(currentInitial.peek());
		},
	};
}
