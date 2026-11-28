import type { Computed, WritableSignal } from '@std-ui/core';
import type { WithFeature } from '../feature.js';

/** Change-tracking members (`dirty`, `initial`, `reset`), grouped under `node.changes`. */
export interface ChangeTracking<T> {
	/** Tracked; true when the node's current value differs (deeply) from its initial value. */
	readonly dirty: Computed<boolean>;
	/** Tracked; the initial value: what `reset()` restores. Replaced when `reset(next)` is given a `next`. */
	readonly initial: Computed<T>;
	/**
	 * Writes the initial value back (members added since are removed, deleted ones re-created). With
	 * `next`, `next` first becomes the new initial value, e.g. `reset(node.peek())` marks the current
	 * value as saved.
	 */
	reset(next?: T): void;
}

/** Mixin added to every node by `changes()`: its change-tracking members under `changes`. */
export interface ChangesMixin<T> {
	readonly changes: ChangeTracking<T>;
}

/**
 * A store `S` after `changes()`: the same tree, with `changes` on every node (members and
 * items too). Built on `S` itself (not rebuilt), so other features already on it are kept.
 * the `reset` method need the signal to be writable
 */
export type WithChanges<S extends WritableSignal> = WithFeature<S, 'changes'>;

// Registers this feature in the shared `Features` registry (see ../feature.ts).
declare module '../feature.js' {
	interface Features<T> {
		changes: ChangesMixin<T>;
	}
}
