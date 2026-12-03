# `@tag()` / `defineElement()` — registering the custom element

Two equivalent ways to turn a `UIElement` subclass (see `../../ui-element.ts`) into a custom element.
Both do the same two things, in order: run the class finalizers (e.g. set
`observedAttributes`), call `customElements.define()`.

```ts
// Decorator form (optional sugar)
@tag('user-badge')
class UserBadge extends UIElement {
	@attribute({ type: Number, reflect: true }) readonly count = store(0);
}

// Decorator-free form: same registries, declared in one typed map
class UserBadge extends UIElement {
	readonly count = store(0);
}
defineElement('user-badge', defineAttributes(UserBadge, { count: { type: Number, reflect: true } }));
```

## `defineElement(name, Class)`

- Runs the class finalizers (see below), then calls `customElements.define(name, Class)`.
- It returns `Class`, so `export const X = defineElement(...)` works.
- Run it **after the class body**, so statics (`styles`, `shadowRootOptions`, ...) already exist.
- It knows nothing about attributes: declare them first with `defineAttributes(Class, { count: opts })`
  (same as `@attribute(opts)`, type-checked against the class). A component without attributes then does not
  bundle the attribute code.
- `defineAttributes` registers per *class* (into the class's own metadata object, see
  `../class-registry.ts`); decorator registrations on the same class are merged, not replaced.
- **Subclasses inherit** their base class's attribute entries, as with decorators. Call `defineAttributes`
  for a **base class before its subclasses**: the subclass links to the base's registrations when it is
  first registered, so a base registered afterwards is not seen by a subclass that was already registered.

## `@tag(name)`

- Runs the class finalizers from the class's `context.metadata`. It must use `context.metadata` rather
  than `Class[Symbol.metadata]`, which is only assigned after class decorators have run.
- Then calls `customElements.define(name, Class)`.

## Class finalizers

`@attribute()` and `defineAttributes()` register `defineObservedAttributes` as a *class finalizer*
(`../class-finalizers.ts`), which sets `observedAttributes` from the registered attributes. `tag()` and
`defineElement()` run whatever is registered, so they do not import the attribute code themselves. Other
features can register their own with `addClassFinalizer(meta, fn)`.

## Why `observedAttributes` is set here

`customElements.define()` reads `observedAttributes` once, at define time. That is why attribute
registration has to happen before it, and why neither form can add attributes afterwards.

## Related reading

- [`../README.md`](../README.md) — all decorators and their decorator-free forms.
- [`../attribute/README.md`](../attribute/README.md) — attributes, converters, reflection.
- [`@std-ui/ext` context](../../../../../ext/src/decorators/context/README.md) - `@provide` / `@consume` (add-on package).
