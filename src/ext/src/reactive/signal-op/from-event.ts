import type { Subscribable } from '../to-signal/types.js';

/** Emits each event. Never completes or errors, so only `dispose()` detaches the listener. */
export function fromEvent<E extends Event = Event>(
	target: EventTarget,
	type: string,
	options?: AddEventListenerOptions,
): Subscribable<E> {
	return {
		subscribe(observer) {
			const handler = (e: Event): void => observer.next?.(e as E);
			target.addEventListener(type, handler, options);
			return { unsubscribe: () => target.removeEventListener(type, handler, options) };
		},
	};
}

/**
 * Emits `read()` on subscribe and after every event. For state that changes with an event
 * (`innerWidth`, `matchMedia().matches`) where the first value must not wait for the first event.
 */
export function fromEventState<T>(
	target: EventTarget,
	type: string,
	read: () => T,
	options?: AddEventListenerOptions,
): Subscribable<T> {
	return {
		subscribe(observer) {
			// Listen before the first read so an event fired during `read()` is not missed.
			const sub = fromEvent(target, type, options).subscribe({ next: () => observer.next?.(read()) });
			observer.next?.(read());
			return sub;
		},
	};
}
