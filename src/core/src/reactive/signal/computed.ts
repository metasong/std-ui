// Read-only derived value: `computed()`. Lazily recomputes when dependencies change. A
// `Signal.Computed` from `signal-polyfill` plus `peek()`.

import { Signal } from 'signal-polyfill';
import { installPipe, type PipeFrom } from './pipe.js';
import { untrack } from './tracking.js';
import type { SignalOptions } from './state.js';
import type { ReadableSignal } from './signal-type.js';

/** A read-only, lazily-recomputed derived value. `.get()` reads (and tracks). A standard `Signal.Computed`. */
export class Computed<T> extends Signal.Computed<T> implements ReadableSignal<T> {
	/** The `equals` option this computed was made with (`undefined`: `Object.is`). The polyfill keeps it private;
	 *  it is exposed so `watchSignal()` can apply the same cutoff to a notification that turned out to be a false alarm.
	 *  Parameters are `never` so a `Computed<N>` stays assignable to `Computed<N | undefined>`; the caller casts. */
	readonly equals: ((prev: never, next: never) => boolean) | undefined;
	constructor(fn: () => T, options: SignalOptions<T> = {}) {
		super(fn, options);
		this.equals = options.equals;
	}
	/** Reads the current value without tracking it as a dependency. */
	peek(): T {
		return untrack(() => this.get());
	}
	/** Calls `feature(this)` and returns its result, so features chain: `computed(...).with(check)`.
	 * The core knows no feature; each one is a function that extends the node (see the `ext` package). */
	with<R>(feature: (node: this) => R): R {
		return feature(this);
	}
	/** `pipe(this, ...ops)`: runs this signal through operators, one signal per stage. See `./pipe.ts`. */
	declare readonly pipe: PipeFrom<this>;
}
installPipe(Computed.prototype);

/** Creates a read-only derived value, lazily re-run whenever a signal/computed it reads changes.
 * `options.equals` (default `Object.is`) is checked against the previous value on recompute, same
 * role as `Signal.Computed`'s `equals` option in the proposed standard signals API. */
export function computed<T>(fn: () => T, options: SignalOptions<T> = {}): Computed<T> {
	return new Computed<T>(fn, options);
}
