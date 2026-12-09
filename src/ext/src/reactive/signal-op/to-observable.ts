import type { SignalLike } from '@std-ui/core';
import type { InteropObservable, PartialObserver, Subscribable, Unsubscribable } from '../to-signal/types.js';
import { fromSignal } from './from-signal.js';

export interface SignalObservable<T> extends Subscribable<T>, InteropObservable<T> {
	subscribe(observer: PartialObserver<T> | ((value: T) => void)): Unsubscribable;
}

/**
 * Observable view of a signal for RxJS (`from(toObservable(sig))`) and other `subscribe()` consumers. Each
 * subscriber gets the current value on subscribe, then every change (batched into one microtask, latest value only).
 * Never completes; unsubscribe to stop. A throwing signal errors the subscriber.
 */
export function toObservable<T>(source: SignalLike<T>): SignalObservable<T> {
	const observable: SignalObservable<T> = {
		subscribe(observer) {
			const target: PartialObserver<T> = typeof observer === 'function' ? { next: observer } : observer;
			return fromSignal<T, T>(source, emit => ({ next: emit })).subscribe(target);
		},
		'@@observable': () => observable,
	};
	return observable;
}
