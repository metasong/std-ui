# Why no `@state()` decorator?

Earlier versions had `@state()` (and `@attribute()`) decorators. `@state()` was removed. A reactive
field of a `UIElement` is now a plain `state(...)` class field:

```ts
@tag('demo-counter')
class DemoCounter extends UIElement {
	readonly count = state(0);
	readonly config = state({ theme: 'dark', limits: { max: 10 } });

	protected override template() {
		return t`<button @click=${() => this.count.update(n => n + 1)}>${this.count.get()} ${this.config.theme.get()}</button>`;
	}
}

el.count.get();      // 0
el.count.set(3); // updates the store and schedules a re-render
```

## History

### 1. Signal hidden behind a plain field

`@state() count = 3` was backed by a signal through a getter/setter. You used it as a plain field
(`this.count`, `this.count = 4`).

Problem: the signal was hidden, so nothing could be composed onto it. You cannot attach
validation / error checking, derived values, or change handling (`computed`, `effect`, `bind`,
flags) to something that only looks like a number.

### 2. Expose the field as the signal (`549c92e`)

The decorator turned the field into its backing store: read with `this.count.get()`, write with
`this.count.set(4)` / `.update()`. Now the signal can be composed with (validation, error state,
derived values, bindings).

Problem: typing. A field decorator can only return an initializer, call `context.addInitializer`,
or register metadata. It **cannot change the declared type** of the field. `@state() a = 1` is
typed `number`, but at runtime it is a store, so `this.a.get()` and `.set()` were IntelliSense errors.

### 3. Remove the decorator (`c9cb97e`)

> remove @state and directly use signalState, because type problem when @state a = 1 // int. not a signal.

Making the field the store itself fixes the type at the source: `SignalState<number>`.
`signalState(...)` (later renamed `state()`) returns a correctly typed signal, so the decorator
added nothing but the type mismatch.

It also removed the machinery that existed to swap a field for an accessor (`field-store.ts`:
`applyFieldStore()` / `createStore()`, the `addInitializer` + `Object.defineProperty` wiring, and the
`onInitialValue` hook `@attribute()` used for converter inference).

### 4. Reconsidered and rejected: `@state()` as sugar for a getter/setter pair

Goal: replace the hand-written pair

```ts
#open = state(false);
get open() { return this.#open.get(); }
set open(value: boolean) { this.#open.set(value); }
```

with `@state() open = false` (plain `el.open` read/write, a signal behind it). The open problem was how to
reach the signal with types: `b.sig` cannot exist on a primitive, so it needs a side channel.

| Idea | Why it fails |
|---|---|
| `el.sig('b')` | String key; nothing ties it to `@state` fields, so a typo or a plain field compiles and throws at runtime. |
| `el.$.b` (mapped type over `this`) | Lists every field, `@state` or not. |
| Phantom brand `b: Field<boolean> = true`, decorator typed to accept only branded fields | Works in theory, but the annotation replaces inference and is as long as `#open = state(false)`; adds a brand type, a reserved `$` member on `UIElement` (breaks "no extra members"), a Proxy, and the accessor machinery removed in step 3. Object/array fields would lose per-leaf reactivity behind an accessor. |

Reasons for rejecting:

- **Same typing wall as step 2.** A decorator cannot change a field's declared type. Every workaround moves
  the cost into an annotation, a side object or a string key.
- **Almost nothing saved.** It trades 3 lines for a brand annotation plus new public surface.
- **Hidden reactivity.** `this.open` in a template silently subscribes; a plain-looking read that tracks is
  the trap of step 1.
- **The pair is not needed.** A `.prop` binding already writes through `.set()` when the property holds a
  writable signal ([`write-property.ts`](../src/element/template/custom-attributes/property/write-property.ts)), so a
  public `readonly open = state(false)` works with `.open=${true}`, `.open=${sig}` and `.open=${link(sig)}`
  (tests: [`property-part.test.ts`](../src/element/template/custom-attributes/property/property-part.test.ts)).
  The only thing lost is plain JS `el.open = true` (write `el.open.set(true)`), which is what the type says.

If plain assignment from outside JS is a hard requirement for one field, write the accessor pair by hand for
that field.

## What replaced each old responsibility

| Old responsibility | Now |
|---|---|
| Create the store from the initial value | The field initializer: `state(initial)` |
| Per-instance store | Each instance runs the initializer, so each gets its own store |
| Plain objects / arrays become a signal tree | `state()` itself (per-leaf reactivity; primitives are a single leaf) |
| `contextKey` on `@state()` | `@provide(key)` / `defineElement({ provide })` |
| Attribute inference from the initial value | `resolveInferredConverter()` reads `this[key].peek()` on first use |
| Composing validation / derived / change handling | The field is a signal: `computed`, `effect`, `bind` work on it directly |

## Rules this implies

- Create the store **per instance**: declare `state(...)` in the class body, not at module level,
  unless sharing is intended.
- Write through `.set()` / `.update()`. Template `.prop` bindings from a parent pass plain values;
  `PropertyPart` forwards them into `.set()` on the child's store.
- A plain `state()` never touches an attribute. To mirror one, use `@attribute()` or
  `defineElement(..., { attributes })`.
- Registration decorators (`@attribute`, `@provide`) are typed to store fields only, so applying
  them to a plain value is a compile error.

The old per-decorator docs were deleted in `80c0258`; recover them with
`git show 80c0258^:src/core/src/element/decorators/state/README.md` (and `design.md`).

See also: [`why-no-request-update.md`](./why-no-request-update.md), [`why-no-update-hooks.md`](./why-no-update-hooks.md), [`../src/reactive/signal/state.md`](../src/reactive/signal/state.md).
