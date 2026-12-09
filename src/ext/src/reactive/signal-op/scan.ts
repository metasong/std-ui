import type { SignalLike } from '@std-ui/core';
import { fromSignal, toDefinedSignal, type Op, type OpOptions } from './from-signal.js';

/**
 * Operator: folds every change of the source into an accumulator, starting from `seed`. The source's current value
 * counts as the first input, so the signal is `reducer(seed, source.get())` straight away. Changes in one synchronous
 * burst fold once (the latest value). `reducer` runs untracked; a throw puts the signal in error.
 *
 * @example
 * // Right: each input arrives in its own tick (user input, timers, awaits).
 * const total = pipe(delta, scan((sum: number, d: number) => sum + d, 0));
 *
 * @example
 * // Wrong: counting writes. Three same-tick sets fold once, so `total` is 3, not 6.
 * const clicks = state(0);
 * const total = pipe(clicks, scan((sum: number, n: number) => sum + n, 0));
 * clicks.set(1); clicks.set(2); clicks.set(3);
 * // Right: count at the write site instead.
 * const count = state(0);
 * count.update(n => n + 1);
 */
export function scan<T, A>(reducer: (acc: A, value: T) => A, seed: A, options?: OpOptions): Op<T, A> {
	return (source: SignalLike<T>) => toDefinedSignal(
		fromSignal<T, A>(source, emit => {
			let acc = seed;
			return {
				next(value) {
					acc = reducer(acc, value);
					emit(acc);
				},
			};
		}, options?.track),
		options,
	);
}
