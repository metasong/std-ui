import { state, type DepthAware, type SignalOptions, type State } from '@std-ui/core';
import { addWith, EQUALS, LEAF, markTreeNode, type Extendable } from './node.js';

/**
 * A tree leaf: a plain `State<T>` plus the tree-node brand (`get(options)` accepts the container reads' options and
 * ignores them: a leaf has no levels) and `with()`.
 * Validation (`check`) and change tracking (`changes`) are separate features added through `with()`.
 */
export type StateLeaf<T> = State<T> & Extendable & DepthAware<T>;

/** Wraps a core `state()` as a tree leaf; the core primitive itself stays standard-shaped. */
export function stateLeaf<T>(value: T, signalOptions?: SignalOptions<T>): StateLeaf<T> {
	return toStateLeaf(state(value, signalOptions), signalOptions);
}

/**
 * Upgrades an existing core `State<T>` into a tree leaf, in place: the same signal object gains
 * the tree-node brand and `with()`, so it is shared, not copied. `equals` is remembered for
 * features that compare values (`changes`; default deep equality). Returns it unchanged if it is
 * already a leaf. The result can be adopted as a member of `store()` trees like any other node.
 */
export function toStateLeaf<T>(source: State<T>, signalOptions?: SignalOptions<T>): StateLeaf<T> {
	if (isStateLeaf(source)) return source;
	const leaf = source as StateLeaf<T>;
	markTreeNode(leaf);
	(leaf as { [LEAF]?: true })[LEAF] = true;
	addWith(leaf);
	if (signalOptions?.equals) (leaf as { [EQUALS]?: unknown })[EQUALS] = signalOptions.equals;
	return leaf;
}

function isStateLeaf<T>(value: State<T>): value is StateLeaf<T> {
	const v = value as { [LEAF]?: true; with?: unknown };
	return v[LEAF] === true && typeof v.with === 'function';
}
