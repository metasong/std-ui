import { toSignal } from '../to-signal/to-signal.js';
import type { ToSignalOptions, ToSignalWithRefresh } from '../to-signal/types.js';

/**
 * One-shot flag: `false` at creation, `true` once `ms` has elapsed. `refresh()` resets it to
 * `false` and restarts the timer; `dispose()` cancels it.
 *
 * @example
 * const ready = fromTimeout(500);
 * ready.refresh(); // false again, flips after another 500ms
 * onCleanup(ready.dispose);
 */
export function fromTimeout(
	ms: number,
	options: Omit<ToSignalOptions<boolean, undefined>, 'initialValue'> = {},
): ToSignalWithRefresh<boolean> {
	// The params form is what provides `refresh`. The source emits `false` synchronously on subscribe,
	// so toSignal's `undefined` is never observed.
	return toSignal(
		() => ms,
		(delay: number) => ({
			subscribe(observer) {
				observer.next?.(false);
				const timer = setTimeout(() => observer.next?.(true), delay);
				return { unsubscribe: () => clearTimeout(timer) };
			},
		}),
		options,
	) as ToSignalWithRefresh<boolean>;
}
