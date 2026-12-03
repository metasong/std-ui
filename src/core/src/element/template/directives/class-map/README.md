# `classMap`

Toggles classes through `classList` instead of rebuilding the whole `class` attribute each render.

```ts
import { t, classMap } from '@std-ui/core';

t`<div class="${classMap({ active: isActive, hidden: !visible })}"></div>`;
t`<div class="${classMap(['btn', isActive ? 'active' : ''])}"></div>`;
t`<div class="base ${classMap({ active: isActive })}"></div>`;        // mixed with static tokens
t`<div class="${classMap({ active: this.isActive })}"></div>`;        // signal value
t`<div class="${classMap(this.classes)}"></div>`;                     // signal of a map
t`<div class="${classMap(['btn', this.kind])}"></div>`;               // signal inside an array
t`<div class="${classMap(this.classList)}"></div>`;                   // signal of an array
```

Must be bound to the `class` attribute; anywhere else it throws.

## Input

| Argument | Meaning |
| --- | --- |
| `Record<string, unknown>` | Truthy value adds the key, falsy removes it. Any value may be a signal. |
| `string[]` | Each entry is split on whitespace and added. Empty and non-string entries are ignored. Entries dropped on a later render are removed. Any entry may be a signal of a string. |
| signal of a record or array | Re-applied whenever the signal changes. |
| `null`, `undefined`, `false` | No classes (so `cond && { ... }` works). |

## Behavior

- Only classes this directive added are ever removed. Classes from static markup, other code or `classList` calls are left alone.
- Static tokens in the same attribute (`class="btn ${classMap(...)}"`) are merged into the same diff, so neither side clobbers the other.
- Only changed classes touch the DOM (`classList.add` / `remove`).
- With a signal, a change patches only this element's classes; the host template does not re-render. Switching to a plain map stops following, and removing the binding disconnects it.

## Why not a string?

`class=${isActive ? 'active' : ''}` rewrites the whole attribute and overwrites anything else on `class`. `classMap` remembers what it set last time and diffs.

## See also

- [`design.md`](./design.md): implementation.
- [`../style-map/README.md`](../style-map/README.md): sibling `styleMap`.
- [`../README.md`](../README.md): all built-in directives.
- [`../../tag-funcs/html/html.md`](../../tag-funcs/html/html.md#directives): binding kinds and custom directives.
