import { toSignal } from '../to-signal/to-signal.js';
import type { Subscribable, ToSignal, ToSignalOptions } from '../to-signal/types.js';

export type FromEventOptions<T, U> = ToSignalOptions<T, U> & { listener?: AddEventListenerOptions };
export type FromEventReadOptions<Target extends EventTarget, T> = Omit<FromEventOptions<T, undefined>, 'initialValue'> & {
	read: (target: Target) => T;
	initialValue?: never;
};

/** Raw event source; `fromEvent` wraps it so callers get a signal. */
export function eventSource<E extends Event = Event>(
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

/** Raw source of `read()` on subscribe and after every event. */
export function eventStateSource<T>(
	target: EventTarget,
	type: string,
	read: () => T,
	options?: AddEventListenerOptions,
): Subscribable<T> {
	return {
		subscribe(observer) {
			// Listen before the first read so an event fired during `read()` is not missed.
			const sub = eventSource(target, type, options).subscribe({ next: () => observer.next?.(read()) });
			observer.next?.(read());
			return sub;
		},
	};
}

/**
 * Signal of the latest event. Holds `initialValue` (default `undefined`) until the first one.
 * Never completes or errors, so only `dispose()` detaches the listener.
 *
 * With `read`, the signal holds `read(target)` instead of the event: evaluated now and after every
 * event (`w => w.innerWidth`, `list => list.matches`), so the first value does not wait for an event
 * and the type has no `undefined`.
 *
 * @example
 * const lastClick = fromEvent<MouseEvent, null>(button, 'click', { initialValue: null });
 * const width = fromEvent(window, 'resize', { read: w => w.innerWidth });
 */
export function fromEvent<E extends Event = Event>(target: EventTarget, type: string): ToSignal<E | undefined>;
export function fromEvent<Target extends EventTarget, T>(
	target: Target,
	type: string,
	options: FromEventReadOptions<Target, T>,
): ToSignal<T>;
export function fromEvent<E extends Event, const U extends E | null | undefined>(
	target: EventTarget,
	type: string,
	options: FromEventOptions<E, U> & { initialValue: U },
): ToSignal<E | U>;
export function fromEvent<E extends Event>(
	target: EventTarget,
	type: string,
	options: FromEventOptions<E, undefined>,
): ToSignal<E | undefined>;
export function fromEvent(
	target: EventTarget,
	type: string,
	options: Partial<FromEventReadOptions<EventTarget, unknown>> & FromEventOptions<Event, unknown> = {},
): ToSignal<unknown> {
	const { listener, read, ...signalOptions } = options;
	// A `read` source emits synchronously on subscribe, so toSignal's `undefined` is never observed.
	const source = read
		? eventStateSource(target, type, () => read(target), listener)
		: eventSource(target, type, listener);
	return toSignal(source as Subscribable<unknown>, signalOptions as ToSignalOptions<unknown, undefined>);
}
