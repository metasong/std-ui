import type { SignalLike } from '@std-ui/core';
import { toSignal } from '../to-signal/to-signal.js';
import type { ToSignalOptions } from '../to-signal/types.js';
import { fromSignal, toSignalOptions, type Op, type OpOptions, type OpOptionsWithInitial } from './from-signal.js';

/**
 * Operator: keeps the last value of the source that passed `predicate`, ignoring the rest. Holds `initialValue`
 * (default `undefined`) until one passes. Use it to hold the last non-null / valid value of a signal that goes empty.
 *
 * @example
 * const lastUser = pipe(user, latch((u: User | null): u is User => u !== null));
 */
export function latch<T, S extends T, const U>(
	predicate: (value: T) => value is S,
	options: OpOptionsWithInitial<U>,
): Op<T, S | U>;
export function latch<T, S extends T>(predicate: (value: T) => value is S, options?: OpOptions): Op<T, S | undefined>;
export function latch<T, const U>(predicate: (value: T) => boolean, options: OpOptionsWithInitial<U>): Op<T, T | U>;
export function latch<T>(predicate: (value: T) => boolean, options?: OpOptions): Op<T, T | undefined>;
export function latch<T>(
	predicate: (value: T) => boolean,
	options: OpOptions & { initialValue?: unknown } = {},
): Op<T, unknown> {
	return (source: SignalLike<T>) => toSignal(
		fromSignal<T, T>(source, emit => ({
			next(value) {
				if (predicate(value)) emit(value);
			},
		}), options.track),
		toSignalOptions(options) as ToSignalOptions<T, undefined>,
	);
}
