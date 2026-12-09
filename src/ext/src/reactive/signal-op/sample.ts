import { peekSignal, type SignalLike } from '@std-ui/core';
import type { ToSignal } from '../to-signal/types.js';
import { fromSignal, toDefinedSignal, type OpOptions } from './from-signal.js';

/**
 * Operator: snapshot of the source taken each time `trigger` changes (the trigger's value is ignored). Starts at the
 * source's current value. Source changes alone do not update it.
 *
 * @example
 * const saved = pipe(draft, sample(saveClicks));
 */
export function sample(trigger: SignalLike<unknown>, options?: Omit<OpOptions, 'track'>): <T>(source: SignalLike<T>) => ToSignal<T> {
	return <T>(source: SignalLike<T>) => toDefinedSignal(
		fromSignal<unknown, T>(trigger, emit => ({
			next: () => emit(peekSignal(source)),
		})),
		options,
	);
}
