import type { ToSignal } from '../to-signal/types.js';
import { fromEvent, type FromEventReadOptions } from './from-event.js';

/**
 * Signal of a media query's `matches`, live. Calls `matchMedia` at creation, so create it
 * where `matchMedia` exists (not at module scope under SSR).
 *
 * @example
 * const dark = fromMediaQuery('(prefers-color-scheme: dark)');
 * dark.get(); // true | false, updates when the OS theme flips
 */
export function fromMediaQuery(
	query: string,
	options: Omit<FromEventReadOptions<MediaQueryList, boolean>, 'read'> = {},
): ToSignal<boolean> {
	return fromEvent(matchMedia(query), 'change', { ...options, read: list => list.matches });
}
