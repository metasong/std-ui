# `link` — link a source signal to a signal held by an element property

```ts
t`<my-slider .level=${link(form.level)}></my-slider>`                       // form.level -> slider.level
t`<my-slider .level=${link(form.level, { twoWay: true })}></my-slider>`     // both ways
```

`link(source, options?)` calls [`linkSignal(source, element[prop], options)`](../../../../reactive/link/README.md). The
element property must already hold a writable signal (a component's `state()` field); same options: `twoWay`, `convert`,
`convertBack`, `cut`.

| | `.prop=${sig}` | `bind()` | `link()` |
| --- | --- | --- | --- |
| Property holds | a value | a value | a signal |
| Driven by | render | render + a DOM event | signal changes, no event |
| Default | value written | two-way | one-way |

## `link()` or `raw()`?

`.prop=${raw(sig)}` hands your signal object to the property: one signal, shared, replacing the component's own.
`link(sig)` keeps the component's own signal and syncs values between the two.

| Need | Use |
| --- | --- |
| The component exposes a signal field; follow or sync it, with `twoWay`, `convert`, `cut` | `link()` |
| One shared signal, no sync step | `raw()` |
| The property is a plain field (a callback, a store) that should hold the signal | `raw()` |
| The component reads the signal while it is constructed, before any link exists | `raw()` |

## Notes

- The element must be upgraded when the part updates, which holds when the host is in the live document. Otherwise
  `link()` throws in dev builds.
- The link is built once and rebuilt only when the source, the property's signal, `twoWay`, `cut`, or whether
  `convert` / `convertBack` are given changes. An inline `convert` arrow is fine: the latest one is called.
- Removed when the binding is torn down (`disconnected()`). The initial sync writes the source into the property's
  signal, replacing the component's own default.
