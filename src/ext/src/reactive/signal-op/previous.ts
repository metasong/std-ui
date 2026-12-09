import type { SignalLike } from '@std-ui/core';
import { toSignal } from '../to-signal/to-signal.js';
import type { ToSignal, ToSignalOptions } from '../to-signal/types.js';
import { fromSignal, toSignalOptions, type OpOptions, type OpOptionsWithInitial } from './from-signal.js';

/**
 * Operator: the value the source had before its latest change. Holds `initialValue` (default `undefined`) until the
 * first change. A burst of synchronous writes counts as one change, so intermediate values are skipped.
 *
 * @example
 * // Right: changes in separate ticks.
 * const n = state(1);
 * const p = pipe(n, previous());
 * n.set(2); // after a flush, p is 1
 *
 * @example
 * // Wrong: expecting the value before the last `set` in a same-tick burst.
 * n.set(2); n.set(3); // after a flush, p is 1, not 2
 */
export function previous<const U>(options: OpOptionsWithInitial<U>): <T>(source: SignalLike<T>) => ToSignal<T | U>;
export function previous(options?: OpOptions): <T>(source: SignalLike<T>) => ToSignal<T | undefined>;
export function previous(options: OpOptions & { initialValue?: unknown } = {}) {
	return <T>(source: SignalLike<T>): ToSignal<unknown> => toSignal(
		fromSignal<T, T>(source, emit => {
			let last: T;
			return {
				next(value, first) {
					if (!first) emit(last);
					last = value;
				},
			};
		}, options.track),
		toSignalOptions(options) as ToSignalOptions<T, undefined>,
	);
}

/**
 * Operator: `[previous, current]` after each change; `initialValue` (default `undefined`) until the first one.
 * Same-tick bursts collapse like `previous`.
 *
 * @example
 * const n = state(1);
 * const pair = pipe(n, pairwise());
 * n.set(2); // after a flush, pair is [1, 2]
 * // Wrong: n.set(2); n.set(3) in one tick gives [1, 3], not [1, 2] then [2, 3].
 */
export function pairwise<const U>(
	options: OpOptionsWithInitial<U>,
): <T>(source: SignalLike<T>) => ToSignal<[previous: T, current: T] | U>;
export function pairwise(options?: OpOptions): <T>(source: SignalLike<T>) => ToSignal<[previous: T, current: T] | undefined>;
export function pairwise(options: OpOptions & { initialValue?: unknown } = {}) {
	return <T>(source: SignalLike<T>): ToSignal<unknown> => toSignal(
		fromSignal<T, [T, T]>(source, emit => {
			let last: T;
			return {
				next(value, first) {
					if (!first) emit([last, value]);
					last = value;
				},
			};
		}, options.track),
		toSignalOptions(options) as ToSignalOptions<[T, T], undefined>,
	);
}
