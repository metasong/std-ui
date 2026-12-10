# `link` — link a source signal to a signal held by an element property

```ts
t`<my-slider .level=${link(form.level)}></my-slider>`                          // both ways
t`<my-slider .level=${link(form.level, { twoWay: false })}></my-slider>`       // form.level -> slider.level only
```

`link(source, options?)` calls [`linkSignal(source, element[prop], options)`](../../../../reactive/link/README.md). The
element property must already hold a writable signal (a component's `state()` field); same options: `twoWay`, `convert`,
`convertBack`, `cut`.

**Two-way by default**, unlike `linkSignal`. One-way is already `.prop=${sig}`, so `link()` exists for syncing. The source
wins the initial sync. Opt out with `twoWay: false`. It is also one-way when `convert` is given without `convertBack`,
since there is no way to convert back.

| | `.prop=${sig}` | `bind()` | `link()` |
| --- | --- | --- | --- |
| Property holds | a value, or a signal (written through `.set()`) | a value | a signal |
| Driven by | render | render + a DOM event | signal changes, no event |
| Default | value written, one-way | two-way | two-way |

## `link()` or `raw()`?

On a property that holds a writable signal, `.prop=${raw(sig)}` does **not** replace it: the binding calls
`own.set(sig)`, so the component's signal ends up holding your signal object as its value. Nothing is shared. On a plain
field (a callback, a store) `raw()` is assigned as is.

| Need | Use |
| --- | --- |
| The component exposes a signal field; sync it, with `twoWay`, `convert`, `cut` | `link()` |
| One-way follow, no options | `.prop=${sig}` |
| The property is a plain field that should hold the signal object | `raw()` |

There is no way to make the child's signal *be* your signal instance.

## Notes

- The element must be upgraded when the part updates, which holds when the host is in the live document. Otherwise
  `link()` throws in dev builds.
- The link is built once and rebuilt only when the source, the property's signal, `twoWay`, `cut`, or whether
  `convert` / `convertBack` are given changes. An inline `convert` arrow is fine: the latest one is called.
- Removed when the binding is torn down (`disconnected()`). The initial sync writes the source into the property's
  signal, replacing the component's own default.
