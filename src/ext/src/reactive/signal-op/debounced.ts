import type { SignalLike } from '@std-ui/core';
import type { ToSignal } from '../to-signal/types.js';
import { fromSignal, toDefinedSignal, type OpOptions } from './from-signal.js';

/**
 * Operator: copy of the source that updates `ms` after the last change (trailing edge). Starts at the source's
 * current value. `dispose()` stops it and cancels the pending update.
 *
 * @example
 * const search = pipe(query, debounced(300));
 */
export function debounced(ms: number, options?: OpOptions): <T>(source: SignalLike<T>) => ToSignal<T> {
	return <T>(source: SignalLike<T>) => toDefinedSignal(
		fromSignal<T, T>(source, emit => {
			let timer: ReturnType<typeof setTimeout> | undefined;
			return {
				next(value, first) {
					if (first) return emit(value);
					clearTimeout(timer);
					timer = setTimeout(() => emit(value), ms);
				},
				teardown: () => clearTimeout(timer),
			};
		}, options?.track),
		options,
	);
}
