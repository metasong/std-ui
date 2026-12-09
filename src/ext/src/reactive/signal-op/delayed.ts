import type { SignalLike } from '@std-ui/core';
import type { ToSignal } from '../to-signal/types.js';
import { fromSignal, toDefinedSignal, type OpOptions } from './from-signal.js';

/**
 * Operator: copy of the source that shows each change `ms` later, in order. Unlike `debounced`, changes in separate
 * ticks are all kept; a same-tick burst arrives as one change (the latest). Starts at the source's current value,
 * with no delay.
 *
 * @example
 * const shown = pipe(src, delayed(50));
 * // src.set('b') now, src.set('c') a tick later: shown is 'b' 50ms after the first, 'c' 50ms after the second.
 * // Wrong: src.set('b'); src.set('c') in one tick never shows 'b'.
 */
export function delayed(ms: number, options?: OpOptions): <T>(source: SignalLike<T>) => ToSignal<T> {
	return <T>(source: SignalLike<T>) => toDefinedSignal(
		fromSignal<T, T>(source, emit => {
			const timers = new Set<ReturnType<typeof setTimeout>>();
			return {
				next(value, first) {
					if (first) return emit(value);
					const timer = setTimeout(() => {
						timers.delete(timer);
						emit(value);
					}, ms);
					timers.add(timer);
				},
				teardown() {
					for (const timer of timers) clearTimeout(timer);
					timers.clear();
				},
			};
		}, options?.track),
		options,
	);
}
