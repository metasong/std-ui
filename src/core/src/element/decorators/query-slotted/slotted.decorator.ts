// `@slotted()` - declares that a light-DOM component takes children for its `slot()`s (see `./README.md`).

import { addClassHooks } from '../../ui-element-hooks.js';
import { ownMetadata } from '../class-registry.js';
import { slotSnapshotHooks } from './slot-content.js';

/**
 * Class decorator: the component projects its children with `slot()`, so they are captured on connect,
 * before the first render replaces them. The light-DOM counterpart of `static shadowRootOptions` + `<slot>`.
 *
 * ```ts
 * @tag('x-card')
 * @slotted()
 * class Card extends UIElement {
 *   protected override template() { return () => t`<header>${slot('title')}</header>${slot()}`; }
 * }
 * ```
 *
 * Without decorators, call it on the class before `defineElement()`: `slotted()(Card)`.
 */
export function slotted() {
	return function <T extends CustomElementConstructor>(ctor: T, context?: ClassDecoratorContext): T {
		addClassHooks(context?.metadata ?? ownMetadata(ctor), slotSnapshotHooks);
		return ctor;
	};
}
