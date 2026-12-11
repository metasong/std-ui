import { toSignal } from '../to-signal/to-signal.js';
import type { ToSignalOptions, ToSignalWithRefresh } from '../to-signal/types.js';

/**
 * Signal of a tick count (0, 1, 2, ...) every `ms`, like RxJS `interval`. Holds `initialValue`
 * (default `undefined`) until the first tick. Never completes. `refresh()` restarts the count
 * from 0 (the old value stays until the next tick); `dispose()` stops the timer.
 *
 * @example
 * const tick = fromInterval(1000, { initialValue: 0 });
 * onCleanup(tick.dispose);
 */
export function fromInterval(ms: number): ToSignalWithRefresh<number | undefined>;
export function fromInterval<const U extends number | null | undefined>(
	ms: number,
	options: ToSignalOptions<number, U> & { initialValue: U },
): ToSignalWithRefresh<number | U>;
export function fromInterval(
	ms: number,
	options: ToSignalOptions<number, undefined>,
): ToSignalWithRefresh<number | undefined>;
export function fromInterval(ms: number, options: ToSignalOptions<number, unknown> = {}): ToSignalWithRefresh<unknown> {
	return toSignal(
		() => ms,
		(delay: number) => ({
			subscribe(observer) {
				let tick = 0;
				const timer = setInterval(() => observer.next?.(tick++), delay);
				return { unsubscribe: () => clearInterval(timer) };
			},
		}),
		options as ToSignalOptions<number, undefined>,
	);
}
