// Shared contract between the tree's container nodes (./array, ./object) and their children.

import {
	computed,
	DEPTH_AWARE,
	isDepthAware,
	isSignalLike,
	pipe as corePipe,
	type DepthAware,
	type DepthOptions,
	type PipeFrom,
} from '@std-ui/core';
import { DEV } from '../../dev/flag.js';

/**
 * Tracked plain-value read of any signal: a tree node gets `get(options)`, a plain core / standard signal
 * (`state()`, `computed()`, `toSignal()`) only its `get()`. Default options: every level.
 */
export { readSignal as readValue } from '@std-ui/core';

const STRUCTURE: Readonly<DepthOptions> = Object.freeze({ structure: true });

/** Tracks which members `node` has (keys / items added or removed), without reading any member's value. A plain signal has none: no-op. */
export function trackStructure(node: object): void {
	if (isDepthAware(node)) node.get(STRUCTURE);
}

/** Brands `node` as a tree node (see `isTreeNode`). */
export function markTreeNode(node: object): void {
	(node as { [DEPTH_AWARE]?: true })[DEPTH_AWARE] = true;
}

/**
 * Carried by every tree node: `node.with(feature)` calls `feature(node)` and returns its result, so
 * separate features chain onto a node: `store(0).with(check).with(changes)`. The core knows no feature.
 */
export interface Extendable {
	with<R>(feature: (node: this) => R): R;
	/** `pipe(node, ...ops)`: runs the node through operators, as `state().pipe()` does. */
	pipe: PipeFrom<this>;
}

// One shared function: `pipe` is called through the node, so `this` is the node.
function pipeMethod(this: unknown, ...ops: Array<(source: any) => any>): unknown {
	return (corePipe as (source: unknown, ...ops: Array<(source: any) => any>) => unknown)(this, ...ops);
}

/** Gives a node its `with()` and `pipe()` methods. */
export function addWith(node: object): void {
	// `this`, not `node`: object / array nodes are proxies, and a feature must get the one the user holds.
	(node as { with?: unknown }).with = function (this: unknown, feature: (node: unknown) => unknown) {
		return feature(this);
	};
	(node as { pipe?: unknown }).pipe = pipeMethod;
}

/** Hidden slot holding a leaf's `equals` option, for features (`changes`) that compare values. */
export const EQUALS = Symbol('equals');

/**
 * Minimal node contract needed from each child node (satisfied by `State`, arrays, and objects).
 * Only what a parent reads from a child is listed. Features (`check`, `changes`) add their own
 * members from outside, so they are not part of this contract.
 */
export interface ItemNode<T> {
	get(): T;
	peek(): T;
	set(value: any): void;
	changes?: { reset: (next?: any) => void };
}

/** Marks a tree leaf, so a container can tell a member whose value it tracks from one it descends into. */
export const LEAF = Symbol('leaf');

/**
 * A member's value for a container tracking `depth >= 1` levels. A leaf is the item itself, so its value is
 * tracked (setting it replaces the item). A container member is tracked only when `depth` reaches inside it;
 * at the last level it is opaque: read untracked (a write inside it is a change of the item's own state, not of this
 * level), or, with `structure`, tracked for which members it has.
 */
export function readMember(node: { get(): unknown; peek(): unknown }, depth: number, structure: boolean): unknown {
	if (!isDepthAware(node) || (node as { [LEAF]?: true })[LEAF]) return node.get();
	if (depth >= 2) return node.get({ depth: depth - 1, structure });
	return structure ? node.get({ structure: true }) : node.peek();
}

/** Type of a node built by this module (`store()`, `stateObject()`, `stateArray()`, leaves). */
export interface TreeNode extends DepthAware {
	peek(): unknown;
	set(value: any): void;
}

/**
 * Runtime check for `TreeNode`: the brand `markTreeNode` sets on every node, including a derived array (`filter`,
 * `toSorted`, `map`), which has no `with()`. Plain core signals and look-alikes with the same method names are not nodes.
 */
export function isTreeNode(value: unknown): value is TreeNode {
	return isDepthAware(value) && typeof (value as { peek?: unknown }).peek === 'function';
}

/** Marks a container whose members are bare values (`rawArray`, `rawObject`): it has no child nodes to extend or descend into. */
export const RAW = Symbol('raw');

/** Throws unless `options` is a `DepthOptions`: used by `get(options)` and `store(value, options)`. */
export function assertDepthOptions(options: DepthOptions): void {
	const depth = options?.depth;
	if (
		typeof options !== 'object' ||
		options === null ||
		(depth !== undefined && depth !== 'all' && !(Number.isInteger(depth) && depth >= 0))
	) {
		throw new TypeError(
			DEV
				? "state: get() takes an options object `{ depth?: number | 'all', structure?: boolean }`, with `depth` a whole number >= 0 or 'all'"
				: 'state: invalid get() options',
		);
	}
}

/**
 * The `get(options)` read of a container: what it tracks is given by `depth` and `structure` (see `DepthOptions`),
 * the value it returns is always the same plain one. One computed per `(depth, structure)`, as `at(i)` has per index.
 * @param replacement Tracked read of replacement of the node itself (what a plain `state()` tracks).
 * @param deep Plain value following every level.
 * @param members Tracked read of which members exist (`members.get()`, `nodes.get()`).
 * @param build Plain value from the current members, reading each through `read`.
 */
export function depthRead<T, M>(
	replacement: () => void,
	deep: { get(): T; peek(): T },
	members: () => M,
	build: (members: M, read: (member: any) => unknown) => T,
): (options?: DepthOptions) => T {
	// Index 0: depth only. Index 1: depth plus `structure`.
	const cache: [Map<number, { get(): T }>, Map<number, { get(): T }>] = [new Map(), new Map()];
	return (options) => {
		if (options === undefined) return (replacement(), deep.peek());
		assertDepthOptions(options);
		const depth = options.depth ?? 0;
		if (depth === 'all') return deep.get();
		const structure = options.structure === true;
		if (depth === 0) return ((structure ? members : replacement)(), deep.peek());
		const byDepth = cache[structure ? 1 : 0];
		let c = byDepth.get(depth);
		if (!c) byDepth.set(depth, (c = computed(() => build(members(), (m) => readMember(m, depth, structure)))));
		return c.get();
	};
}

/**
 * Guards writes into an *existing* member: a node there would be stored as a function (leaf) or
 * have its method names read as keys (object), so it is rejected. A node is adopted only when a
 * member is built (construction, new key, new item).
 */
export function assertNotNode(value: unknown): void {
	if (isTreeNode(value)) {
		throw new TypeError(
			DEV
				? 'state: cannot write a state node into an existing member; nodes are adopted at construction or as a new key / item'
				: 'state: cannot write a node into a member',
		);
	}
}

/** Untracked `[key, member]` pairs of a container node (object members via `_`, array items by index); none for a leaf. */
export function childEntries(node: object): (readonly [string | number, unknown])[] {
	if ((node as { [RAW]?: true })[RAW]) return [];
	const members = (node as { _?: object })._;
	if (members) return Object.entries(members);
	const out: (readonly [number, unknown])[] = [];
	for (let i = 0, c; (c = (node as Record<number, unknown>)[i]) !== undefined; i++) out.push([i, c]);
	return out;
}

function childNodes(node: object): unknown[] {
	return childEntries(node).map(([, c]) => c);
}

const EXTENSIONS = Symbol('extensions');

/** A feature added to tree nodes from outside (e.g. `check`): called once per node it reaches. */
export type Extension = (node: object, parent?: object) => void;

// A feature attaches to any `SignalLike` (`isSignalLike`): a tree node, or a plain
// `state()` / `computed()` / `Signal.State`. Its value is read with `readValue`.
function applyExtension(node: unknown, ext: Extension, parent?: object): void {
	if (!isSignalLike(node)) return;
	const list = ((node as { [EXTENSIONS]?: Extension[] })[EXTENSIONS] ??= []);
	if (list.includes(ext)) return; // already extended (shared or revisited node)
	list.push(ext); // remembered, so members this node gets later are extended too
	ext(node, parent); // parent: the container this node was reached through (first one, for a shared node)
	for (const [, child] of childEntries(node)) applyExtension(child, ext, node);
}

/**
 * Applies `ext` to `root` and every descendant now, and to any member `root`'s tree builds later
 * (new keys, pushed items). Idempotent per `(node, ext)`, so a node shared by two trees is extended once.
 */
export function extendTree(root: object, ext: Extension): void {
	applyExtension(root, ext);
}

/** Called by containers when they build a member later: gives it (and its subtree) the parent's extensions. */
export function inheritExtensions(parent: object, child: unknown): void {
	const list = (parent as { [EXTENSIONS]?: Extension[] })[EXTENSIONS];
	if (list) for (const ext of [...list]) applyExtension(child, ext, parent);
}

function reaches(node: unknown, target: object, seen: Set<unknown>): boolean {
	if (node === target) return true;
	if (!isTreeNode(node) || seen.has(node)) return false;
	seen.add(node);
	return childNodes(node).some((c) => reaches(c, target, seen));
}

/**
 * Throws if attaching `child` under `parent` would create a cycle, i.e. `child` is `parent` or
 * already contains it (directly or through adopted nodes). Pass the node a user holds (the proxy).
 */
export function assertAcyclic(parent: object, child: unknown): void {
	if (reaches(child, parent, new Set())) {
		throw new TypeError(DEV ? 'state: circular reference detected; a node cannot contain itself' : 'state: circular reference');
	}
}


/** Structural equality for plain data: arrays and plain objects recurse, `Date` by time, else `Object.is`. */
export function deepEqual(a: unknown, b: unknown): boolean {
	if (Object.is(a, b)) return true;
	if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
	if (a instanceof Date || b instanceof Date) {
		return a instanceof Date && b instanceof Date && a.getTime() === b.getTime();
	}
	if (Array.isArray(a) || Array.isArray(b)) {
		return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((v, i) => deepEqual(v, b[i]));
	}
	const ka = Object.keys(a);
	const kb = Object.keys(b);
	return (
		ka.length === kb.length &&
		ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEqual((a as any)[k], (b as any)[k]))
	);
}
