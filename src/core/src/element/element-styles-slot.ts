import type { ElementStyles } from './element-styles.js';

let elementStylesClass: (new () => ElementStyles) | undefined;

/** Called by the `css` module when it loads, so `UIElement` can style itself without importing the styling code. */
export function provideElementStyles(impl: new () => ElementStyles): void {
	elementStylesClass = impl;
}

/** `undefined` when no `css` was ever imported, which also means no element has `static styles`. */
export function createElementStyles(): ElementStyles | undefined {
	return elementStylesClass && new elementStylesClass();
}
