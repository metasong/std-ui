// `defineAttributes(Class, { field: options })`: the decorator-free equivalent of `@attribute()`, feeding the
// same registry (`./metadata.ts`). Call it before `defineElement()`, which sets `observedAttributes` from it:
//
// ```ts
// class MyBadge extends UIElement {
//   readonly count = store(0);
//   readonly label = store('hi');
// }
// defineElement('my-badge', defineAttributes(MyBadge, { count: { type: Number, reflect: true }, label: {} }));
// ```

import { ownMetadata } from '../class-registry.js';
import { addClassFinalizer } from '../class-finalizers.js';
import { addClassHooks } from '../../ui-element-hooks.js';
import type { AttributeOptions } from './attribute.decorator.js';
import { attributeDefs, createAttributeDef, defineObservedAttributes } from './metadata.js';
import { attributeHooks } from './wire-reflect.js';

/** `defineAttributes` map: field name -> `AttributeOptions`. Fields may be `store()` stores or plain fields (`reflect` needs a store). */
export type AttributesMap<I> = { [K in keyof I & string]?: AttributeOptions };

/** Registers attribute-mirrored fields on `ctor`. Returns `ctor`. */
export function defineAttributes<C extends CustomElementConstructor>(ctor: C, attributes: AttributesMap<InstanceType<C>>): C {
	const meta = ownMetadata(ctor);
	for (const [key, options] of Object.entries(attributes)) {
		attributeDefs.register(meta, createAttributeDef(key, (options ?? {}) as AttributeOptions));
		addClassHooks(meta, attributeHooks);
		addClassFinalizer(meta, defineObservedAttributes);
	}
	return ctor;
}
