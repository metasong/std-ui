// `defineElement(name, Class)`: the decorator-free equivalent of `@tag(name)` - registers a `UIElement`
// subclass as a custom element. Attributes are declared separately with `defineAttributes()` (see
// `../attribute/define-attributes.ts`), so a component without attributes does not bundle that code.
// Run it after the class body so the statics (`styles`, `shadowRootOptions`, ...) already exist.

import { runClassFinalizers } from '../class-finalizers.js';

/** Registers `ctor` as the custom element `name`. Returns `ctor`. */
export function defineElement<C extends CustomElementConstructor>(name: string, ctor: C): C {
	runClassFinalizers(ctor);
	customElements.define(name, ctor);
	return ctor;
}
