// Work that must run on a class right before `customElements.define()`, registered by the feature that needs it
// (`@attribute()` sets `observedAttributes`, which the browser reads once, at define time). `tag()` and
// `defineElement()` only run what is registered, so they stay free of any one feature and a bundle without
// attributes does not carry the attribute code.

import { createClassRegistry } from './class-registry.js';

/** `context` is the class decorator's own context when called from `tag()`, absent from `defineElement()`. */
export type ClassFinalizer = (ctor: CustomElementConstructor, context?: ClassDecoratorContext) => void;

const finalizers = createClassRegistry<ClassFinalizer>('classFinalizers');

/** Registers `finalizer` on a class's metadata (`context.metadata` in a decorator, `ownMetadata(ctor)` otherwise). Once per function. */
export function addClassFinalizer(meta: object, finalizer: ClassFinalizer): void {
	if (!finalizers.has(meta, finalizer)) finalizers.register(meta, finalizer);
}

/** Runs the finalizers of `ctor` and its ancestors. From a class decorator pass its `context`: `ctor[Symbol.metadata]` is not assigned yet. */
export function runClassFinalizers(ctor: CustomElementConstructor, context?: ClassDecoratorContext): void {
	for (const finalizer of context ? finalizers.read(context.metadata) : finalizers.get(ctor)) finalizer(ctor, context);
}
