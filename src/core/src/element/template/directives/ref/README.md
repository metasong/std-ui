# `ref`

Gives access to a rendered element, like a `ref`.
Bind it on the element itself (no attribute name):

```ts
import { t, ref, createRef } from '@std-ui/core';

const input = createRef<HTMLInputElement>();
t`<input ${ref(input)}>`;               // input.get() === the <input> after render
t`<input ${ref(el => el?.focus())}>`;   // callback form
```

- `createRef<T>()` returns a signal of the element: `undefined` before render and after teardown. Call it to read (tracked in effects and templates) or `.peek()` for an untracked read.
- A callback receives the element on render, and `undefined` on teardown or when the binding switches to another ref.
- Re-rendering with the same ref does nothing; passing a different `Ref` clears the old one and sets the new one.
- A callback replaced by another callback is **not** a switch: an inline `ref(el => ...)` is a new function on every render, and it still runs only once (on first render), then with `undefined` on teardown (the latest callback is the one called). Switching between a `Ref` and a callback does clear the old and set the new.
- Several element bindings and normal attributes can share a tag: `<div class=${c} ${ref(a)} ${ref(b)}>`.
- Falsy values are ignored (`${cond && ref(r)}`); any other non-directive in an element slot throws.
- The callback is called with `this` = the `host` given to `render(result, container, { host })`
  (`UIElement` passes itself; default: none). `@event` handlers get the same `this` (default: the element).

## `createRefs`: collect many elements

`createRefs<T>()` returns a read-only signal of **every** element bound to it, in document order. Use it for the rows of a `map`:

```ts
const rows = createRefs<HTMLLIElement>();
t`<ul>${map(list, x => t`<li ${ref(rows)}>${x}</li>`)}</ul>`;
effect(() => console.log(rows.get().length));   // re-runs when a row is added or removed
rows.peek()[0]?.focus();                        // first row in the DOM
```

Design:

- **A separate type, not a `State`.** `ref()` tells a `Ref` from a callback by `set`, so a `State<T[]>` would be read as a single `Ref` and overwritten. `Refs` has no public write side; `ref()` writes through private symbol keys.
- **Document order, sorted on every read.** `map` can reorder keyed rows without re-running `ref` (the element is unchanged), so no event could invalidate a cache. Cost: O(n log n) per read; each read returns a fresh array.
- **Notifies on add/remove only**, via one version signal: n rows mounting in one render notify once. A pure reorder does not notify.
- **Counted per element.** `<a ${ref(r)} ${ref(r)}>` adds the element once; it leaves only when both bindings are gone. Removal is by identity, so one binding never drops another's element.
- **Switching** a binding to a `Ref` or callback removes its element from the old `Refs`.
- **Virtualized lists** hold only the mounted rows, not every item.
- **Do not read it in `template()` of the host that renders the rows.** `ref` writes it during render, so the host would subscribe to a list it is still changing. Derive with `computed(() => rows.get().length)` and bind that, or read inside `effect()` / event handlers.
- There is no selector query (`viewChildren('.x')`): `@query` / `@queryAll` (in `@std-ui/ext`) are the non-reactive form.

Demo: the **Refs** section of the tour page, [`demo/pages/tour/sections/refs-section.ts`](../../../../../../../demo/pages/tour/sections/refs-section.ts).

Implementation: element slots are the Builder's `onTagSlot` hook (see [`../../factory/design.md`](../../factory/design.md)),
backed by `ElementPart` in `parts/element-part.ts`.
