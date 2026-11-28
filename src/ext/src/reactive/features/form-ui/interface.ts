import type { Computed, ReadableSignal, State } from '@std-ui/core';
import type { WithFeature } from '../feature.js';

/**
 * A flag with a resolved read and an own write: `flag()` is tracked and combines this node's own flag
 * with the related nodes' (ancestors for `readonly` / `disabled`, descendants for `touched`);
 * `flag.own` is this node's writable flag.
 */
export type Flag = Computed<boolean> & { readonly own: State<boolean> };

/** Form UI members, grouped under `node.formUi`. */
export interface FormUi {
	/**
	 * Tracked; this node or any descendant is touched: the user left the control (or validation was
	 * reported). Drives error display. Write this node's own flag with `touched.own.set()`.
	 */
	readonly touched: Flag;
	/** Tracked; readonly on this node or any ancestor. Write this node's own flag with `readonly.own.set()`. */
	readonly readonly: Flag;
	/** Tracked; disabled on this node or any ancestor. Write this node's own flag with `disabled.own.set()`. */
	readonly disabled: Flag;
	/** Marks this node's own flag touched. */
	touch(): void;
	/** Clears this node's own flag (a touched descendant still makes `touched()` true). */
	untouch(): void;
	/** Marks this node and every descendant touched. */
	touchAll(): void;
	/** Marks this node and every descendant untouched. */
	untouchAll(): void;
}

/** Mixin added to every node by `formUi()`. */
export interface FormUiMixin {
	readonly formUi: FormUi;
}

/** A store `S` after `formUi()`: the same tree, with `formUi` on every node. */
export type WithFormUi<S extends ReadableSignal> = WithFeature<S, 'formUi'>;

// Registers this feature in the shared `Features` registry (see ../feature.ts).
declare module '../feature.js' {
	interface Features<T> {
		formUi: FormUiMixin;
	}
}
