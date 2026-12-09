import { effect, readSignal, subtle, type DepthOptions, type SignalLike } from '@std-ui/core';
import { toSignal } from '../to-signal/to-signal.js';
import type { Subscribable, ToSignal, ToSignalOptions } from '../to-signal/types.js';

/** Options for operators whose first value is the source's current value, so initialValue has no use. */
export type OpOptions = Omit<ToSignalOptions<unknown, undefined>, 'initialValue'> & {
	/**
	 * What to track when the source is a store node: `node.get(track)`, e.g. `{ depth: 'all' }` to react to changes
	 * inside it. Default: the node's plain `get()`, which tracks replacement only. No effect on plain signals.
	 */
	track?: DepthOptions;
};

/** Operator options for ones that can start empty: initialValue is the value before the first change. */
export type OpOptionsWithInitial<U> = OpOptions & { initialValue: U };

/** An operator: a signal in, a new signal out. Call it through `pipe`. */
export type Op<A, B> = (source: SignalLike<A>) => ToSignal<B>;

export interface Pipe<T> {
	/** Called for the source's current value (`first`) and after each change. Runs untracked. */
	next(value: T, first: boolean): void;
	/** Releases timers or other resources on unsubscribe. */
	teardown?(): void;
}

/**
 * Subscribable over a signal: `setup` gets `emit` and returns the per-value handler. Source reads happen in an
 * `effect`, so changes made in one synchronous burst arrive as one value (the latest).
 * A throwing source or handler goes to `observer.error`, which ends the subscription.
 */
export function fromSignal<T, R>(
	source: SignalLike<T>,
	setup: (emit: (value: R) => void) => Pipe<T>,
	track?: DepthOptions,
): Subscribable<R> {
	return {
		subscribe(observer) {
			const pipe = setup(value => observer.next?.(value));
			let first = true;
			const stop = effect(() => {
				let value: T;
				try {
					value = track ? readSignal(source, track) : source.get();
				} catch (error) {
					observer.error?.(error);
					return;
				}
				const isFirst = first;
				first = false;
				// The handler must not subscribe this effect to whatever the user's callbacks read.
				try {
					subtle.untrack(() => pipe.next(value, isFirst));
				} catch (error) {
					observer.error?.(error);
				}
			});
			return { unsubscribe: () => { stop(); pipe.teardown?.(); } };
		},
	};
}

/** `toSignal` for an operator source that always emits synchronously on subscribe, so the value is never `undefined`. */
export function toDefinedSignal<T>(source: Subscribable<T>, options: OpOptions = {}): ToSignal<T> {
	return toSignal(source, toSignalOptions(options) as ToSignalOptions<T, undefined>) as ToSignal<T>;
}

/** Operator options without `track`, which is for `fromSignal`, not for the resulting signal. */
export function toSignalOptions<O extends OpOptions>(options: O): Omit<O, 'track'> {
	const { track: _track, ...rest } = options;
	return rest;
}
