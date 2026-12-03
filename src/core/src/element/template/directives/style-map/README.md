# `styleMap`

Sets inline style properties through `el.style` instead of rebuilding the whole `style` attribute each render.

```ts
import { t, styleMap } from '@std-ui/core';

t`<div style="${styleMap({ color: 'red', fontSize: active ? '16px' : null })}"></div>`;
t`<div style="${styleMap({ '--accent': color })}border: 2px solid #ddd;"></div>`; // mixed with static CSS
t`<div style="${styleMap({ color: this.color })}"></div>`;                         // signal value
t`<div style="${styleMap(this.styles)}"></div>`;                                   // signal of a map
```

Must be bound to the `style` attribute; anywhere else it throws.

## Input

| Argument | Meaning |
| --- | --- |
| `Record<string, string \| number \| null \| undefined>` | Keys may be camelCase (`fontSize`), kebab-case (`font-size`) or custom properties (`--my-color`). Any value may be a signal. |
| signal of a record | Re-applied whenever the signal changes. |
| `null`, `undefined`, `false` | No styles (so `cond && { ... }` works). |

## Behavior

- `null` / `undefined` values are skipped; a property set on an earlier render is removed.
- Other values are stringified and applied with `setProperty`. A trailing `!important` becomes the priority argument.
- Static CSS in the same attribute is parsed and merged into the same diff. This directive's entries win on a clash.
- Only properties this directive set are ever removed; unrelated declarations are left alone.
- With a signal, a change patches only this element's styles; the host template does not re-render. Switching to a plain map stops following, and removing the binding disconnects it.

## Why not a string?

`style="color: ${c}"` rewrites the whole attribute and overwrites unrelated declarations. `styleMap` remembers what it set last time and diffs.

## See also

- [`design.md`](./design.md): implementation.
- [`../class-map/README.md`](../class-map/README.md): sibling `classMap`.
- [`../README.md`](../README.md): all built-in directives.
- [`../../tag-funcs/html/html.md`](../../tag-funcs/html/html.md#directives): binding kinds and custom directives.
