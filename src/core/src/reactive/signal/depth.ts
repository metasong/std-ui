// How far a tracked read of a signal tree reaches. Core only passes the options on: the store (`@std-ui/ext`) gives its
// nodes the meaning, so core has no dependency on it.

/**
 * Tracking (read) or building (`store()`) reach, counted in levels below the node you start from (level 0).
 * A leaf at level `k` is included when `k <= depth`. A container is included when `k < depth`, or when `k === depth`
 * and `structure` is set; any other container at `k === depth` is opaque. Levels below `depth` are not looked at.
 */
export interface DepthOptions {
	/** Levels below the node to include; `'all'` is every level. Reads default to `0`, `store()` to `'all'`. */
	depth?: number | 'all';
	/** Also include the membership (keys / items) of the containers at the last included level. No effect with `'all'`. */
	structure?: boolean;
}

/**
 * Set on every store node, so code that only holds a `SignalLike` can tell one from a plain `state()` / `computed()`
 * (which must not be handed an options object). A symbol rather than a method name, so no member key can shadow it.
 */
export const DEPTH_AWARE: unique symbol = Symbol('std-ui.depth-aware');

/** The members a store node adds to a signal: the brand, and a `get()` that takes tracking options. */
export interface DepthAware<T = unknown> {
	readonly [DEPTH_AWARE]: true;
	get(options?: DepthOptions): T;
}

/** Every level: nested changes re-run the reader. */
export const DEPTH_ALL: Readonly<DepthOptions> = Object.freeze({ depth: 'all' });

export function isDepthAware(value: unknown): value is DepthAware {
	return (typeof value === 'object' || typeof value === 'function') && value !== null && (value as { [DEPTH_AWARE]?: true })[DEPTH_AWARE] === true;
}

/** Tracked read of `signal` at `options`. A plain signal has no depth, so its `get()` is used as is. */
export function readSignal<T>(signal: { get(): T }, options: DepthOptions = DEPTH_ALL): T {
	return isDepthAware(signal) ? (signal.get(options) as T) : signal.get();
}
