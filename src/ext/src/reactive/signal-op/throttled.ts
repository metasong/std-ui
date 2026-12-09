import type { SignalLike } from '@std-ui/core';
import type { ToSignal } from '../to-signal/types.js';
import { fromSignal, toDefinedSignal, type OpOptions } from './from-signal.js';

/**
 * Operator: copy of the source that updates at most once per `ms`. The first change after a quiet period passes at
 * once (leading edge); changes inside the window collapse into one update with the latest value when it ends
 * (trailing edge).
 *
 * @example
 * const scrollY = pipe(rawScrollY, throttled(100));
 */
export function throttled(ms: number, options?: OpOptions): <T>(source: SignalLike<T>) => ToSignal<T> {
	return <T>(source: SignalLike<T>) => toDefinedSignal(
		fromSignal<T, T>(source, emit => {
			let timer: ReturnType<typeof setTimeout> | undefined;
			let lastEmit = -Infinity;
			let latest: T;
			const fire = (): void => {
				timer = undefined;
				lastEmit = Date.now();
				emit(latest);
			};
			return {
				next(value, first) {
					latest = value;
					if (first) {
						lastEmit = Date.now();
						return emit(value);
					}
					if (timer !== undefined) return;
					const wait = ms - (Date.now() - lastEmit);
					if (wait <= 0) fire();
					else timer = setTimeout(fire, wait);
				},
				teardown: () => clearTimeout(timer),
			};
		}, options?.track),
		options,
	);
}
