// Builds a tree of signals that mirrors a value's shape, so each leaf is an independently-writable
// `State` and every container (`./object`, `./array`) holds its children as nodes:
//
//   const a = store({ b: { c: { d: 1 } } });
//   effect(() => console.log(a.deep())); // logs { b: { c: { d: 1 } } }
//   a.b.c.d.set(2);                      // d notifies -> c, b, a deep() dirty -> effect re-runs
//
// Plain objects (`{ ... }` / `Object.create(null)`) become `StateObject`s; arrays `StateArray`s;
// everything else (primitives, class instances, null, undefined, functions, ...) is a leaf `State`.

import type { Computed, State, SignalOptions } from '@std-ui/core';

import { DEV } from '../../dev/flag.js';
import { stateArray, type StateArray } from './array/index.js';
import { stateLeaf, type StateLeaf } from './leaf.js';
import { isTreeNode, type ItemNode, type TreeNode } from './node.js';
import { stateObject, type StateObject } from './object/index.js';

/** A plain object eligible to become a branch node; anything else is a leaf value. */
type PlainObject = Record<string, unknown>;

function isPlainObject(value: unknown): value is PlainObject {
	if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
	const proto = Object.getPrototypeOf(value);
	return proto === Object.prototype || proto === null;
}

// Type-level stand-in for `isPlainObject()`'s runtime check. NOTE: deliberately looser than the
// runtime check (any non-array, non-function object type, not just `{ ... }` literal shapes) -
// `T extends Record<string, unknown>` would be the literal translation, but named `interface`s
// (as opposed to object-literal `type` aliases) don't satisfy that constraint in a conditional
// type even when they're plain data shapes (a long-standing TS quirk: interfaces don't get an
// implicit index signature for `extends` checks the way type-literals do), which would wrongly
// push every `interface`-typed branch (e.g. this app's `AppState`/`Config`) down the `State<T>`
// leaf path instead of the branch path.
type IsBranch<T> = T extends readonly unknown[] // array → leaf
	? false
	: T extends Function | State<any> | Computed<any> // function or core signal → leaf
		? false
		: T extends object // object (incl. null in TS) → branch
			? true
			: false; // primitive(number, string, boolean, bigint, symbol, etc.) | undefined → leaf

/** Recursively makes every leaf in `T` optional, for partial tree updates via branch `.set()`. */
export type DeepPartial<T> = IsBranch<T> extends true // is none array obj(incl. null)?
? { [K in keyof T]?: DeepPartial<T[K]> } // branch → optional nested keys
	: T; // leaf → whole value

/** A tree node viewed read-only: `toStore()` results are nodes without `set` / `update` and must still be recognised. */
type ReadableNode = Pick<TreeNode, 'get' | 'peek' | 'deep'>;

/** True when `T` is, or contains at any depth, an existing tree node. */
type HasNode<T> = T extends ReadableNode
	? true
	: T extends readonly (infer U)[]
		? HasNode<U>
		: IsBranch<T> extends true
			? true extends { [K in keyof T]: HasNode<T[K]> }[keyof T]
				? true
				: false
			: false;

/** `T` with every member that is already a tree node replaced by that node's plain value type. */
type Unwrap<T> = T extends ReadableNode
	? ReturnType<T['peek']>
	: T extends readonly (infer U)[]
		? Unwrap<U>[]
		: IsBranch<T> extends true
			? { [K in keyof T]: Unwrap<T[K]> }
			: T;

/** The plain value type of `T`; `T` itself when it holds no nodes. */
export type Plain<T> = HasNode<T> extends true ? Unwrap<T> : T;

/** Member nodes of a branch, one per key. */
type Members<T> = { readonly [K in keyof T]: Store<T[K]> };

/**
 * The reactive mirror of `T`:
 * - array  → `StateArray` of `Store` items (see `./array`);
 * - plain object → `StateObject` with one `Store` member per key, also reachable as a
 *   same-named property (see `./object`);
 * - anything else → `StateLeaf<T>`.
 *
 * Every node shares the same reads, all returning the plain value: `()` (tracks replacement),
 * `shallow()` (tracks structure), `deep()` (tracks everything below). On a leaf all three are the
 * same read.
 */
export type Store<T> = [T] extends [boolean] // `boolean` is `true | false`: don't distribute it into a union of leaves (`.set(true)` would need `never`)
	? StateLeaf<T>
	: T extends readonly (infer U)[]
		? StateArray<U, Store<U> & ItemNode<U>>
		: IsBranch<T> extends true
			? StateObject<T, Members<T>, DeepPartial<T>> & Members<T>
			: StateLeaf<T>;

/** How far a tree is built: `'value'` = one leaf, `'shallow'` = container + leaf members, `'deep'` = full tree. */
export type StateDepth = 'value' | 'shallow' | 'deep';

/** `store()` options: the leaf `state()` options plus how deep to build. */
export interface StoreOptions<T = unknown> extends SignalOptions<T> {
	/**
	 * - `'deep'` (default): every nested object / array becomes a node.
	 * - `'shallow'`: the root is a container node (`StateObject` / `StateArray`) but each member is
	 *   a leaf holding its value as-is, so nested objects are not walked and only replacing a
	 *   member notifies. Existing nodes passed as members are still adopted.
	 * - `'value'`: the whole value is a single leaf `State`, whatever its shape.
	 *
	 * Reads collapse with the depth: on a `'value'` tree `()`, `shallow()` and `deep()` are the same
	 * read, and `valid` / `errors` / `pending` equal their `all*` aggregates (a leaf has no children);
	 * on a `'shallow'` tree `deep()` is `shallow()`, tracking structure and member replacement.
	 */
	depth?: StateDepth;
	/**
	 * Identity of an item when the value is an array: the root `stateArray` is built with it, so `set()` matches by key
	 * and keeps nodes across a sort or refetch (see `stateArray`'s `key`). Nested arrays are not keyed.
	 */
	key?: (item: any) => unknown;
}

/** Members of a shallow container: one plain leaf per key. */
type LeafMembers<T> = { readonly [K in keyof T]: StateLeaf<T[K]> };

/** The tree `store()` builds with `depth: 'shallow'`. */
export type StoreShallow<T> = T extends readonly (infer U)[]
	? StateArray<U, StateLeaf<U> & ItemNode<U>>
	: IsBranch<T> extends true
		? StateObject<T, LeafMembers<T>, Partial<T>> & LeafMembers<T>
		: StateLeaf<T>;

/** What `store(value, { depth: D })` returns for a value of type `T`. */
export type StoreOf<T, D extends StateDepth> = D extends 'value'
	? StateLeaf<Plain<T>>
	: D extends 'shallow'
		? StoreShallow<Plain<T>>
		: Store<Plain<T>>;

/**
* A store is structured state: a tree/list of states.
*
* Converts a value into a `Store`, recursively: arrays become `stateArray()`s, plain objects
* `stateObject()`s, and everything else a `StateLeaf`.
*
* `options` is forwarded to every leaf `state()` (e.g. to customize `equals`). `options.depth`
* limits how deep the store is built (`'deep'` default, `'shallow'`, `'value'`; see
* `StoreOptions`). Below that depth members are raw values and are not checked for cycles.
*
* Composition: a member that is already a store node is adopted as-is (shared, not copied), so
* the parent's `deep()`, `check` and `changes` include it, and writes through either owner affect
* both. Adoption happens only when a member is built (construction, new key / item), so a node
* can't be passed to replace an existing member.
*
* Throws a `TypeError` on a circular reference (including a node that would contain itself): a
* store models finite plain data. Shared, non-circular references are fine; each occurrence
* becomes its own independent node.
 */
export function store<T, D extends StateDepth = 'deep'>(
	value: T,
	options?: StoreOptions & { depth?: D },
): StoreOf<T, D> {
	const { depth = 'deep', key, ...leafOptions } = options ?? {};
	return build<unknown>(value, leafOptions, depth, new Set(), key) as unknown as StoreOf<T, D>;
}

/** `ancestors` holds the containers on the current construction path (not every visited one). */
function build<T>(
	value: T,
	signalOptions: SignalOptions<unknown> | undefined,
	depth: StateDepth,
	ancestors: Set<object>,
	rootKey?: (item: any) => unknown, // the root array only: members are built without it
): Store<T> {
	// Composition: an existing tree node is adopted as-is, so the parent reads, validates and tracks it.
	if (isTreeNode(value)) return value as Store<T>;
	// `'value'` stops here: whatever the shape, it is one leaf holding the value as-is.
	if (depth === 'value') return stateLeaf(value, signalOptions as SignalOptions<T>) as unknown as Store<T>;
	const container = Array.isArray(value) || isPlainObject(value);
	if (container) {
		if (ancestors.has(value as object)) {
			throw new TypeError(DEV ? 'state: circular reference detected; state must be a finite tree of plain data' : 'state: circular reference');
		}
		ancestors.add(value as object);
	}
	try {
		// Members of a shallow container are leaves (`'value'`); a deep tree recurses.
		const memberDepth: StateDepth = depth === 'shallow' ? 'value' : 'deep';
		const child = (item: unknown) => build(item, signalOptions, memberDepth, ancestors) as unknown as ItemNode<unknown>;
		if (Array.isArray(value) || isPlainObject(value)) {
			const node = Array.isArray(value) ? stateArray(value, child, rootKey ? { key: rootKey } : undefined) : stateObject(value as PlainObject, child);
			// Members built here are leaves, whose `deep()` is just their replacement, so `deep()` is
			// structure + member replacement and equals `shallow()`. An adopted deep node is still
			// tracked through its own `deep()` (this is the one place a shallow parent reaches inside).
			if (depth === 'shallow') (node as { shallow(): unknown }).shallow = node.deep;
			return node as unknown as Store<T>;
		}
		return stateLeaf(value, signalOptions as SignalOptions<T>) as unknown as Store<T>;
	} finally {
		if (container) ancestors.delete(value as object);
	}
}
