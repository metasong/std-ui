// Shared contract between the tree's container nodes (./array, ./object) and their children.

import { computed, isReadableSignal } from '@std-ui/core';
import { DEV } from '../../dev/flag.js';

/**
 * Carried by every tree node: `node.with(feature)` calls `feature(node)` and returns its result, so
 * separate features chain onto a node: `store(0).with(check).with(changes)`. The core knows no feature.
 */
export interface Extendable {
	with<R>(feature: (node: this) => R): R;
}

/** Gives a node its `with()` method. */
export function addWith(node: object): void {
	// `this`, not `node`: object / array nodes are proxies, and a feature must get the one the user holds.
	(node as { with?: unknown }).with = function (this: unknown, feature: (node: unknown) => unknown) {
		return feature(this);
	};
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

/**
 * Tracked plain-value read of any signal. Every tree node has `deep()`; this also accepts plain
 * core / standard signals (`state()`, `computed()`, `toSignal()`), which only have `get()`.
 * @param levels How many levels below `node` to track; see `StateObject.deep`. Default: all.
 */
export function readValue<T>(node: { get(): T }, levels = Infinity): T {
	const deep = (node as { deep?: (levels: number) => T }).deep;
	return typeof deep === 'function' ? deep(levels) : node.get();
}

/** Marks a tree leaf, so a container can tell a member whose value it tracks from one it descends into. */
export const LEAF = Symbol('leaf');

/**
 * A member's value for a container tracking `levels >= 1` levels. A leaf is the item itself, so its value is
 * tracked (setting it replaces the item). A container member is tracked only when `levels` reaches inside it;
 * otherwise it is read untracked, because a write inside it is a change of the item's own state, not of this level.
 */
export function readMember(node: { get(): unknown; peek(): unknown }, levels: number): unknown {
	const n = node as { deep?: (levels: number) => unknown; [LEAF]?: true };
	if (typeof n.deep !== 'function' || n[LEAF]) return node.get();
	return levels >= 2 ? n.deep(levels - 1) : node.peek();
}

/** Type of a node built by this module (`store()`, `stateObject()`, `stateArray()`, leaves). */
export interface TreeNode {
	get(): unknown;
	peek(): unknown;
	deep(levels?: number): unknown;
	set(value: any): void;
}

/**
 * Runtime check for `TreeNode`: an object with `get()`, `peek()` and `deep()`. Plain core signals have no `deep()`.
 * Not `with()`: a derived array (`filter`, `toSorted`, `map`) is a node too, and has none.
 */
export function isTreeNode(value: unknown): value is TreeNode {
	if ((typeof value !== 'object' && typeof value !== 'function') || value === null) return false;
	const node = value as { get?: unknown; peek?: unknown; deep?: unknown };
	return typeof node.deep === 'function' && typeof node.get === 'function' && typeof node.peek === 'function';
}

/**
 * The `deep(levels)` read of a container: all levels share `deep`; `0` is its structure only; `n >= 1` adds the
 * value of each leaf member and descends `n - 1` levels into container members. One computed per `n`, as `at(i)` has per index.
 * @param structure Tracked read of which members exist (`members.get()`, `nodes.get()`).
 * @param build Plain value from the current members, reading each through `read`.
 */
export function levelRead<T, M>(
	deep: { get(): T; peek(): T },
	structure: () => M,
	build: (members: M, read: (member: any) => unknown) => T,
): (levels?: number) => T {
	const byLevels = new Map<number, { get(): T }>();
	return (levels = Infinity) => {
		if (levels === Infinity) return deep.get();
		if (!(levels >= 1)) return (structure(), deep.peek());
		let c = byLevels.get(levels);
		if (!c) byLevels.set(levels, (c = computed(() => build(structure(), (m) => readMember(m, levels)))));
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

// A feature attaches to any `ReadableSignal` (`isReadableSignal`): a tree node, or a plain
// `state()` / `computed()` / `Signal.State`. Its value is read with `readValue`.
function applyExtension(node: unknown, ext: Extension, parent?: object): void {
	if (!isReadableSignal(node)) return;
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
