import { warnOnce } from './part.js';
import { RawValue } from './raw-value.js';

/**
 * DEV only (call as `if (DEV) warnMisplacedValue(...)` so it tree-shakes): warns about a plain value that makes no sense where it is bound (a `RawValue` outside a `.prop`
 * binding, or a function in a child position). Call it from the part's plain path only: neither is a signal,
 * so neither ever reaches a `SignalBinding`. A function in an attribute slot is stringified like any other
 * value, and an event slot never reaches this code, so only the child position flags functions.
 */
export function warnMisplacedValue(value: unknown, position: 'child' | 'attribute' | 'boolean attribute'): void {
	if (value instanceof RawValue) {
		warnOnce(`std-ui html: raw() only applies to a .prop binding; in a ${position} position it would be rendered as "[object Object]". Remove raw() here.`);
	} else if (position === 'child' && typeof value === 'function') {
		warnOnce('std-ui html: a function in a child position is not called; it would be rendered as its source text. Call it (${fn()}) or pass a computed() so the slot follows it.');
	}
}
