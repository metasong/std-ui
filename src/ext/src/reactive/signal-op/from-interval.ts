import type { Subscribable } from '../to-signal/types.js';

/** Emits a tick count (0, 1, 2, ...) every `ms`, like RxJS `interval`. Never completes; `dispose()` stops the timer. */
export function fromInterval(ms: number): Subscribable<number> {
	return {
		subscribe(observer) {
			let tick = 0;
			const timer = setInterval(() => observer.next?.(tick++), ms);
			return { unsubscribe: () => clearInterval(timer) };
		},
	};
}
