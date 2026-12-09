import { fromEventState } from './from-event.js';
import type { Subscribable } from '../to-signal/types.js';

/** Emits `matches` of a media query now and whenever it flips. */
export function fromMediaQuery(query: string): Subscribable<boolean> {
	return {
		subscribe(observer) {
			// Created per subscription so importing this module is safe where `matchMedia` is missing (SSR).
			const list = matchMedia(query);
			return fromEventState(list, 'change', () => list.matches).subscribe(observer);
		},
	};
}
