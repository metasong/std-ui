import type { Computed, ReadableSignal, State } from '@std-ui/core';
import type { WithFeature } from '../feature.js';
import type { PathError, ValidationError } from '../../validation/errors.js';

/** Returns the error(s) for `value`, or nothing when it is valid. Runs on plain (raw) values. */
export type Validator<T> = ((
	value: T,
) => ValidationError | readonly ValidationError[] | null | undefined | void) & {
	/**
	 * Optional, for async validators: tracked; true while the result for `value` is not known yet.
	 * Pending validators make the node's `valid` / `valid.own` false.
	 */
	readonly pending?: (value: T) => boolean;
};

/** The members of `node.check`, on every tree node. Reads of the node itself stay plain `T`. */
export interface CheckTracking<T> {
	/**
	 * Validators for this node's own value; replace them with `validators.set([...])`.
	 * `validators.enabled` is the switch for them, default `true`. While `false` they are not run: no own
	 * errors, not pending, so `valid.own` is true (like a disabled form control). The list is kept, and
	 * descendants are unaffected; they keep their own `validators.enabled`.
	 */
	readonly validators: State<Validator<T>[]> & { readonly enabled: State<boolean> };
	/**
	 * Tracked errors from this node's own validators only (`[]` when valid). `errors.all` lists the
	 * errors of this node and all descendants, each with its path below this node (post-order: each
	 * child's subtree, deepest first, then this node's own errors).
	 */
	readonly errors: Computed<ValidationError[]> & { readonly all: Computed<PathError[]> };
	/**
	 * Tracked; true while this node or any descendant is pending. `pending.own` is true while any of
	 * this node's own validators is still waiting for a result (async).
	 */
	readonly pending: Computed<boolean> & { readonly own: Computed<boolean> };
	/**
	 * Tracked; true when this node and every descendant has no errors and nothing is pending. Without
	 * async validators it equals `errors.all().length === 0`, but cheaper (stops at the first error, builds no list) and only
	 * notifies when the boolean flips, not on every error change. `valid.own` is the same for this
	 * node's own validators only (descendants ignored).
	 */
	readonly valid: Computed<boolean> & { readonly own: Computed<boolean> };
}

/** Mixin added to every node by `check()`: its validation members under `check`. */
export interface CheckMixin<T> {
	readonly check: CheckTracking<T>;
}

/**
 * A store `S` after `check()`: the same tree, with `check` on every node (members and items
 * too). Built on `S` itself (not rebuilt), so other features already on it are kept.
 */
export type WithCheck<S extends ReadableSignal> = WithFeature<S, 'check'>;

// Registers this feature in the shared `Features` registry (see ../feature.ts).
declare module '../feature.js' {
	interface Features<T> {
		check: CheckMixin<T>;
	}
	interface ArrayExtras<U> {
		/** On arrays: `check.eachValidators` run on every item (existing and added later), reported at the item's index. */
		check: { readonly check: { readonly eachValidators: State<Validator<U>[]> } };
	}
	interface ObjectExtras<T> {
		check: {
			readonly check: {
				/** On objects: run on every member (existing and added later), for record-like objects. */
				readonly eachValidators: State<Validator<T[keyof T]>[]>;
				/**
				 * Additional validators per member key, in one call: `form.check.fields({ name: [required()] })`. Applies to
				 * members added later too and replaces the previous `fields(...)`; each member's own `validators` are kept.
				 * Each call replaces the previous one. Setting fields({}) clears it.
				 */
				fields(spec: { readonly [K in keyof T]?: readonly Validator<T[K]>[] }): void;
			};
		};
	}
}
