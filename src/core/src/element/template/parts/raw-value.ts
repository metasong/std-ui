/**
 * Marker made by `raw()`: "this signal is the value, not a source of one". A `.prop` binding assigns `value` as is,
 * and a `ResolvingDirective` receives it as its argument, in both cases without following it.
 */
export class RawValue {
	constructor(readonly value: unknown) {}
}

/**
 * Passes `value` through untouched. A bare signal is followed like in every other position (the binding gets its
 * value and is patched when it changes); wrap it in `raw()` to hand the signal object itself over:
 *
 *   t`<x-chart .source=${this.series}>`;       // the element gets the series' current value
 *   t`<x-chart .source=${raw(this.series)}>`;  // the element gets the signal
 *
 * Meaningful in a `.prop` binding and as an argument of a `ResolvingDirective` (`myDirective(raw(this.source))`);
 * anywhere else it is ignored with a dev warning. After unwrapping it is an ordinary value: written like any
 * other (a store field receives it through `.set()`).
 */
export function raw(value: unknown): RawValue {
	return new RawValue(value);
}
