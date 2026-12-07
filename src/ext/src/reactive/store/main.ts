// Builds a tree of signals that mirrors a value's shape, so each leaf is an independently-writable
// `State` and every container (`./object`, `./array`) holds its children as nodes:
//
//   const a = store({ b: { c: { d: 1 } } });
//   effect(() => console.log(a.get({ depth: 'all' }))); // logs { b: { c: { d: 1 } } }
//   a.b.c.d.set(2);   // d notifies -> c, b, a dirty for a deep read -> effect re-runs
//
// Plain objects (`{ ... }` / `Object.create(null)`) become `StateObject`s; arrays `StateArray`s;
// everything else (primitives, class instances, null, undefined, functions, ...) is a leaf `State`.

import type { Computed, DepthAware, DepthOptions, State, SignalOptions } from '@std-ui/core';

import { DEV } from '../../dev/flag.js';
import { rawArray, stateArray, type KeyedStateArray, type RawArray, type StateArray } from './array/index.js';
import { stateLeaf, type StateLeaf } from './leaf.js';
import { assertDepthOptions, isTreeNode, type ItemNode } from './node.js';
import { rawObject, stateObject, type RawObject, type StateObject } from './object/index.js';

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
type ReadableNode = DepthAware & { peek(): unknown };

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
 * Every node shares the same read, `get(options)`, which returns the plain value and tracks what `options` ask for:
 * nothing (replacement only), `{ structure: true }`, `{ depth: n }`, `{ depth: 'all' }` (see `DepthOptions`).
 * On a leaf every read is the same.
 */
export type Store<T> = [T] extends [boolean] // `boolean` is `true | false`: don't distribute it into a union of leaves (`.set(true)` would need `never`)
	? StateLeaf<T>
	: T extends readonly (infer U)[]
		? StateArray<U, Store<U> & ItemNode<U>>
		: IsBranch<T> extends true
			? StateObject<T, Members<T>, DeepPartial<T>> & Members<T>
			: StateLeaf<T>;

/**
 * `store()` options: the leaf `state()` options plus how far to build (`DepthOptions`; the default is `depth: 'all'`).
 * A level below `depth` holds its value as-is, with no node: see `store()`.
 */
export interface StoreOptions<T = unknown> extends SignalOptions<T>, DepthOptions {
	/** Levels below the root that become nodes: `0` is the root only, `'all'` (default) is every level. */
	depth?: number | 'all';
	/**
	 * Also make the containers at the last level (`depth`) nodes, with their members as raw values. Without it such a
	 * container is a single leaf holding its value.
	 */
	structure?: boolean;
	/**
	 * Identity of an item when the value is an array: the root `stateArray` is built with it, so `set()` matches by key
	 * and keeps nodes across a sort or refetch (see `stateArray`'s `key`). Nested arrays are not keyed. With
	 * `{ depth: 0, structure: true }` it makes the root a keyed row source instead (see `rawArray`).
	 */
	key?: (item: any) => unknown;
}

/** `D - 1` for the depths with a table entry; a larger one stays `number`, which keeps building nodes. */
type Dec<D extends number> = [never, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12][D] extends infer R extends number ? R : number;

/** Members of a container at depth `D`, each built with the depth left below it. */
type MembersAt<T, D extends number, S extends boolean> = { readonly [K in keyof T]: StoreAt<T[K], D, S> };

/**
 * The tree `store(value, { depth: D, structure: S })` builds for `T`: a leaf takes a node while `D >= 0`; a container is
 * a node while `D > 0`, or when `D` is `0` and `S` is set (then its members are raw); otherwise it is one leaf.
 */
export type StoreAt<T, D extends number, S extends boolean> = [T] extends [boolean]
	? StateLeaf<T>
	: T extends readonly (infer U)[]
		? D extends 0
			? S extends true
				? RawArray<U>
				: StateLeaf<T>
			: StateArray<U, StoreAt<U, Dec<D>, S> & ItemNode<U>>
		: IsBranch<T> extends true
			? D extends 0
				? S extends true
					? RawObject<T>
					: StateLeaf<T>
				: StateObject<T, MembersAt<T, Dec<D>, S>, Partial<T>> & MembersAt<T, Dec<D>, S>
			: StateLeaf<T>;

type DepthOf<O> = O extends { readonly depth: infer D } ? D : 'all';

/**
 * What `store(value, options)` returns for a value of type `T`. A `depth` that is not a literal number (`number`)
 * can't be followed by the type, so it reads as `'all'`.
 */
export type StoreOf<T, O extends DepthOptions = {}> = DepthOf<O> extends infer D extends number
	? number extends D
		? Store<Plain<T>>
		: StoreAt<Plain<T>, D, O extends { readonly structure: true } ? true : false>
	: Store<Plain<T>>;

/** A `key` option: the identity of a list item. */
type KeyFn = (item: any) => unknown;

/** A list node built with a `key` is a `KeyedStateArray` (lookup and edits by key); any other node is unchanged. */
export type KeyedOf<S> = S extends StateArray<infer U, infer N> ? KeyedStateArray<U, N> : S;

/**
* A store is structured state: a tree/list of states.
*
* Converts a value into a `Store`, recursively: arrays become `stateArray()`s, plain objects
* `stateObject()`s, and everything else a `StateLeaf`.
*
* `options` is forwarded to every leaf `state()` (e.g. to customize `equals`). `options.depth` and
* `options.structure` (`DepthOptions`) limit how far the store is built; the default `depth: 'all'` builds every level.
* A leaf at level `k` is a node when `k <= depth`. A container is a node when `k < depth`, or `k === depth` with
* `structure`, and then its members at `k + 1` are bare values (`RawArray` / `RawObject`: no node each, any edit
* notifies the container, a node cannot be a member, and `key` makes the root list a keyed `map()` row source);
* any other container at `k === depth` is one leaf holding its value as-is. Bare values are not checked for cycles.
*
*   store(data)                                   // every level
*   store(data, { depth: 0 })                     // the whole value is one leaf
*   store(data, { depth: 1 })                     // a container of leaf members; nested objects are one leaf each
*   store(ids, { depth: 0, structure: true })     // a list whose items are raw values
*
* Composition: a member that is already a store node is adopted as-is (shared, not copied), so
* the parent's deep read, `check` and `changes` include it, and writes through either owner affect
* both. Adoption happens only when a member is built (construction, new key / item), so a node
* can't be passed to replace an existing member.
*
* Throws a `TypeError` on a circular reference (including a node that would contain itself): a
* store models finite plain data. Shared, non-circular references are fine; each occurrence
* becomes its own independent node.
 */
// TypeScript can't infer only some type arguments: `store<string[]>(v, { depth: 0 })` gives `T` explicitly, so `O` falls
// back to `{}` and the result would be typed as a full tree. These overloads take only `T`, so the common option shapes
// still type correctly when the value type is written out (`store<string[]>([], { depth: 0, structure: true })`).
export function store<T>(value: T, options: StoreOptions & { readonly depth: 1; readonly structure: true; readonly key: KeyFn }): KeyedOf<StoreOf<T, { readonly depth: 1; readonly structure: true }>>;
export function store<T>(value: T, options: StoreOptions & { readonly depth: 1; readonly structure?: false; readonly key: KeyFn }): KeyedOf<StoreOf<T, { readonly depth: 1 }>>;
export function store<T>(value: T, options: StoreOptions & { readonly depth: 0; readonly structure: true }): StoreOf<T, { readonly depth: 0; readonly structure: true }>;
export function store<T>(value: T, options: StoreOptions & { readonly depth: 0; readonly structure?: false }): StoreOf<T, { readonly depth: 0 }>;
export function store<T>(value: T, options: StoreOptions & { readonly depth: 1; readonly structure: true }): StoreOf<T, { readonly depth: 1; readonly structure: true }>;
export function store<T>(value: T, options: StoreOptions & { readonly depth: 1; readonly structure?: false }): StoreOf<T, { readonly depth: 1 }>;
export function store<T, const O extends DepthOptions = {}>(value: T, options: StoreOptions & O & { readonly key: KeyFn }): KeyedOf<StoreOf<T, O>>;
export function store<T, const O extends DepthOptions = {}>(value: T, options?: StoreOptions & O): StoreOf<T, O>;
export function store<T, const O extends DepthOptions = {}>(
	value: T,
	options?: StoreOptions & O,
): unknown {
	if (options !== undefined) assertDepthOptions(options);
	const { depth = 'all', structure = false, key, ...leafOptions } = options ?? {};
	return build<unknown>(value, leafOptions, depth, structure, new Set(), key);
}

/** `ancestors` holds the containers on the current construction path (not every visited one). */
function build<T>(
	value: T,
	signalOptions: SignalOptions<unknown> | undefined,
	depth: number | 'all', // levels still to build below this value
	structure: boolean,
	ancestors: Set<object>,
	rootKey?: (item: any) => unknown, // the root array only: members are built without it
): Store<T> {
	// Composition: an existing tree node is adopted as-is, so the parent reads, validates and tracks it.
	if (isTreeNode(value)) return value as Store<T>;
	const container = Array.isArray(value) || isPlainObject(value);
	// Past the last level a container is one leaf holding its value as-is, unless `structure` asks for a node of it.
	if (!container || (depth === 0 && !structure)) return stateLeaf(value, signalOptions as SignalOptions<T>) as unknown as Store<T>;
	// Members are bare values (no node each), so there is nothing to descend into and no cycle to follow.
	if (depth === 0) return (Array.isArray(value) ? rawArray(value, rootKey ? { key: rootKey } : undefined) : rawObject(value as PlainObject)) as unknown as Store<T>;
	if (ancestors.has(value as object)) {
		throw new TypeError(DEV ? 'state: circular reference detected; state must be a finite tree of plain data' : 'state: circular reference');
	}
	ancestors.add(value as object);
	try {
		const below = depth === 'all' ? 'all' : depth - 1;
		const child = (item: unknown) => build(item, signalOptions, below, structure, ancestors) as unknown as ItemNode<unknown>;
		const node = Array.isArray(value)
			? stateArray(value, child, rootKey ? { key: rootKey } : undefined)
			: stateObject(value as PlainObject, child);
		return node as unknown as Store<T>;
	} finally {
		ancestors.delete(value as object);
	}
}
