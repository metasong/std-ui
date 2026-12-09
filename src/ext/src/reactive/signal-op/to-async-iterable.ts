import type { SignalLike } from '@std-ui/core';
import type { Unsubscribable } from '../to-signal/types.js';
import { fromSignal } from './from-signal.js';

export interface ToAsyncIterableOptions {
	/** Ends the iteration when aborted. */
	signal?: AbortSignal;
}

/**
 * `for await (const v of toAsyncIterable(sig))`: yields the current value, then each change. It is conflating: a
 * consumer slower than the signal sees only the latest value, never a backlog. Leaving the loop (`break`, `return`,
 * abort) unsubscribes; a throwing signal rejects the pending `next()`.
 */
export function toAsyncIterable<T>(source: SignalLike<T>, options: ToAsyncIterableOptions = {}): AsyncIterable<T> {
	return {
		[Symbol.asyncIterator](): AsyncIterator<T> {
			let latest: { value: T } | undefined;
			let failure: { error: unknown } | undefined;
			let done = false;
			let waiter: { resolve: (result: IteratorResult<T>) => void; reject: (error: unknown) => void } | undefined;
			let sub: Unsubscribable | undefined;

			const stop = (): void => {
				done = true;
				sub?.unsubscribe();
				options.signal?.removeEventListener('abort', onAbort);
			};
			const onAbort = (): void => {
				stop();
				waiter?.resolve({ done: true, value: undefined });
				waiter = undefined;
			};

			sub = fromSignal<T, T>(source, emit => ({ next: emit })).subscribe({
				next(value) {
					if (done) return;
					if (waiter) {
						waiter.resolve({ done: false, value });
						waiter = undefined;
					} else {
						latest = { value };
					}
				},
				error(error) {
					if (done) return;
					stop();
					if (waiter) {
						waiter.reject(error);
						waiter = undefined;
					} else {
						failure = { error };
					}
				},
			});
			// `stop()` may have run during the synchronous first emission, before `sub` existed.
			if (done) sub.unsubscribe();
			if (options.signal?.aborted) onAbort();
			else options.signal?.addEventListener('abort', onAbort, { once: true });

			return {
				next() {
					if (latest) {
						const { value } = latest;
						latest = undefined;
						return Promise.resolve({ done: false, value });
					}
					if (failure) {
						const { error } = failure;
						failure = undefined;
						return Promise.reject(error);
					}
					if (done) return Promise.resolve({ done: true, value: undefined });
					return new Promise((resolve, reject) => { waiter = { resolve, reject }; });
				},
				return() {
					onAbort();
					return Promise.resolve({ done: true, value: undefined });
				},
			};
		},
	};
}
