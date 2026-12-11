# UIElement

Base class for components: a native Custom Element whose `template()` is a **setup function that returns a render function**. No `requestUpdate()`; to re-render, write a signal (see [why](../../doc/why-no-request-update.md)).

## `template()`: setup + render

```ts
@tag('my-counter')
class MyCounter extends UIElement {
  protected override template() {
    // Setup: runs once per connection, untracked.
    const count = state(0);
    const onClick = () => count.set(count.get() + 1);
    const double = computed(() => count.get() * 2);
    this.effect(() => console.log(count.get()));

    // Render: runs now, then again whenever a signal it reads changes.
    return () => t`
      <button @click=${onClick}>${count.get()}</button>   <!-- read: render re-runs -->
      <output>${double}</output>                          <!-- bare signal: only this slot updates -->
    `;
  }
}
```

A bare signal in a slot (`${double}`) is not read by the render function, so it does not re-run it. The slot follows the signal itself. Use `.get()` when the value must drive the template's structure; pass the signal when only one slot changes (see [signal bindings](./template/signal-binding-plan.md)). Several signals in one attribute (`title="${a} and ${b}"`) share a single effect.

| Part | Runs | Tracked | Use for |
|---|---|---|---|
| `template()` body (setup) | once per connect (again after reconnect) | no | signals, `this.effect()`, handlers, locals |
| returned function (render) | on connect, then on every change of a signal it reads | yes | returning `t` markup, or patching the DOM imperatively (return nothing) |

Rules:
- Return a function or nothing. Anything else throws a `TypeError` naming the element.
- Return nothing for no render effect work (setup-only component).
- Setup is untracked: a parent's render effect connecting this child will not subscribe to signals read in setup.
- Setup state is recreated on every reconnect. Keep state that must survive a disconnect in fields.
- Effects made with `this.effect()` in setup are disposed on disconnect. Setup has no `onCleanup`; use `this.onDisconnect(fn)`, the effect body's `onCleanup`, or `disconnect()`.
- Prefer `onDisconnect(fn)` over `disconnect()`: it keeps the cleanup beside the setup it undoes, with no fields to carry handles between `connect()` and `disconnect()`.
- `onDisconnect(fn)` is public: runs `fn` once on the next disconnect (per connection, register again after reconnect), returns an unregister function. Cleanups run in registration order, with effect and hook cleanups.

```ts
template() {
	const onKey = (e: KeyboardEvent) => { /* ... */ };
	window.addEventListener('keydown', onKey);
	this.onDisconnect(() => window.removeEventListener('keydown', onKey));
}
```

## Lifecycle order (per connection)

1. `beforeConnect` hooks
2. `connect()` (first connect only, see `#connected`)
3. `connected` hooks
4. `template()` setup, then first render
5. `firstUpdated()` (once), then `updated()` and `updated` hooks after every render
6. On disconnect: effects, hook cleanups and `onDisconnect()` callbacks run, then `disconnect()`

## Migrating from the old `template()`

```ts
// before: re-run on every change
protected override template() { return t`<b>${n.get()}</b>`; }
// after: wrap the body
protected override template() { return () => t`<b>${n.get()}</b>`; }
```

## Related

- [`ui-element.ts`](./ui-element.ts)
- [HTML templates](./template/tag-funcs/html/html.md)
- [Decorators](./decorators/README.md)
