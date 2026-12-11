# `.prop=${value}` - `PropertyPart` design

How a `.prop` binding writes to an element, with plain values and with signals on either side. Code:
[`property-part.ts`](./property-part.ts), [`write-property.ts`](./write-property.ts). Tests:
[`property-part.test.ts`](./property-part.test.ts), [`signal-binding.test.ts`](../../parts/signal-binding.test.ts).

## Principle: signals are first-class

In std-ui a signal is a first-class citizen of a binding, on both sides, with no marker needed:

- **As the source** (the bound value), a signal is followed automatically: its value is followed, and followed
  again whenever it changes.
- **As the target** (the property already holds a writable signal), the value is set automatically through its
  `.set()`; the signal itself is never replaced.

The escape hatches are explicit and rare: `raw(sig)` to hand over the signal object as a value, `link()` to sync
two signals. Everything below follows from this default.

## Two independent questions

| Question | Decided by |
|---|---|
| Is the **source** followed or handed over as an object? | the bound value: `sig` (followed) or `raw(sig)` (the object) |
| Is the **target** written by assignment or through its `.set()`? | the current `el[prop]`: a writable signal gets `.set()`, anything else is assigned |

Source side, in `PropertyPart.update()`: a bare signal is followed (its value is written, and re-written on
change). A `RawValue` is never followed; it is unwrapped and written as a plain value.

Target side, in `writeProperty()`: if `el[prop]` is a writable signal and differs from the value, call
`current.set(value)`; otherwise `el[prop] = value`. Plain assignment would replace the signal itself.

## Resulting behavior

| Binding | `el[prop]` is a plain field | `el[prop]` is a writable signal `p` |
|---|---|---|
| `.p=${5}` | `el.p = 5` | `p.set(5)` |
| `.p=${src}` | `el.p = src.get()`, kept updated | `p.set(src.get())`, kept updated (one-way) |
| `.p=${raw(src)}` | `el.p = src` | `p.set(src)`: `p` holds the signal as a value (`State<State<T>>`), **not an alias** |
| `.p=${link(src)}` | dev error | two-way link between `src` and `p` (`twoWay: false` for one-way), see [`link`](../../directives/link/README.md) |

The binding never replaces a signal held by the element. To make the child's signal follow yours, use `link()`.

## Rejected: `.p.raw=${raw(src)}` (replace the target signal)

Idea: a `.raw` modifier on the property turns off the target's `.set()` path (`el.p = src`), and `raw()` turns off
source following, so together they alias the child's signal to `src`. Parsing already allows it (`.p.raw` is name
`p` with modifier `raw`; `PropertyPart` could list it in `warnIgnoredModifiers(..., ['raw'])` and pass a flag to
`writeProperty`).

Not built, because:

- **Stale subscriptions.** Parts update after the element is connected, so the child's render effect, `@attribute`
  reflection and `@provide` registration already subscribed to the old signal instance. After the swap they keep
  reacting to a signal nobody writes. It only works for a child that never caches the signal, re-reads `this.p` in
  every effect and is replaced before its first render, which the parent cannot know.
- **Little gain.** `link()` covers the same intent (two signals kept equal) without the hazard.
- **Footgun.** `.p.raw=${5}` would replace the signal with the number.

Revisit only for a concrete component that reads its signal lazily and needs the same instance.

## Notes

- `Object.is(value, #value)` in `#write` skips repeated writes of the same value, so a re-render with an unchanged
  value does not call `.set()` again.
- `raw()` outside a `.prop` binding is meaningless and warns in dev, see
  [`misplaced-value.ts`](../../parts/misplaced-value.ts).
- Performance: the `typeof` pre-check before `hasSignal()` in `update()` is deliberate, see the comment there.
