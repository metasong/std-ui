// The part of the directive protocol every binding needs: recognizing a directive value. The rest of it
// (`DirectiveSlot`, signal arguments) lives in `directive.ts` and is reached through `createDirectiveSlot`, so a
// template that never uses a directive does not bundle it.

import type { DirectiveResult, DirectiveReturn, DirectiveSlot } from './directive.js';

export const directiveTag = Symbol('directiveResult');

/** Returned from `update()` to mean "I already applied my update (or there's nothing
 *  new to apply) - leave whatever's currently on the element alone". Distinct from returning
 *  `null`/`undefined`, which still means "remove this attribute". */
export const noChange: unique symbol = Symbol('noChange');

/**
 * @param value - Anything a template interpolation produced - a plain string/number, `null`, a
 *   `classMap()`/`styleMap()`/custom `directive()`-made call, etc.
 * @returns `true` only for values made by a `directive()`-made function (tagged with the private
 *   `directiveTag` symbol); `AttributePart` uses this to decide whether to dispatch to
 *   `applyDirective()` or just stringify the value as usual.
 */
export function isDirectiveResult(value: unknown): value is DirectiveResult {
	return typeof value === 'object' && value !== null && directiveTag in value;
}

let slotClass: (new (onSignalChange?: (value: DirectiveReturn) => void) => DirectiveSlot) | undefined;

/** Called by `directive.ts` when it loads. A directive value can only exist once `directive()` was imported, which is
 *  why a part that sees one can rely on the slot being there. */
export function provideDirectiveSlot(impl: typeof slotClass): void {
	slotClass = impl;
}

export function createDirectiveSlot(onSignalChange?: (value: DirectiveReturn) => void): DirectiveSlot {
	return new slotClass!(onSignalChange);
}
