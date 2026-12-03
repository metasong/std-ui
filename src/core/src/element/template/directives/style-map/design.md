# `styleMap` — internal design

Implementation of the built-in `style` attribute directive. Usage: [`README.md`](./README.md).

## Layout

| File | Owns |
|---|---|
| [`main.ts`](./main.ts) | `toCssPropertyName()`, `StyleMapDirective` + `export const styleMap = directive(StyleMapDirective)`. |
| [`index.ts`](./index.ts) | Re-export. |
| [`style-map.test.ts`](./style-map.test.ts) | Behavior tests through `AttributePart` directly. |
| [`../signal-directives.test.ts`](../signal-directives.test.ts) | Signal tests for `classMap`, `styleMap`, `unsafeHtml`. |
| [`../index.ts`](../index.ts) | Public re-export with other directives. |
| [`../directives.test.ts`](../directives.test.ts) | End-to-end tests through `t()` / `render()`. |

Dispatch is generic, see [`../directive.ts`](../directive.ts). The directive has no signal code: see [Signals](#signals).

## Why it mutates the DOM and returns `noChange`

Returning a value would give one string for `setAttribute`, replacing the entire `style` attribute. This
directive diffs only properties **it** set. It overrides `update()`, mutates `element.style`, and
returns `noChange`.

Same overall pattern as [`../class-map/design.md`](../class-map/design.md).

## Lifecycle

1. **Constructor**: `partInfo.type === PartType.ATTRIBUTE` and `name === 'style'`, else throw.
2. **`#previous`**: `Set<string>` of CSS property names this instance last set (canonical names
   after `toCssPropertyName()`).
3. **`update(part, styles)`**: build `next` from the static portion of the attribute (`part.staticText`, if any) and then
   the non-nullish entries (they win on a clash); `setProperty` for each, `removeProperty` for dropped ones; store the
   names in `#previous`; return `noChange`.

## Signals

`StyleMapDirective` extends `ResolvingDirective`, so `update()` only ever receives a plain record: every signal replaced
by its current value. The framework runs `update()` again when a signal changes, and the host template does not
re-render. Where signals may sit, and who resolves them: [`../signal-args.md`](../signal-args.md).

A changed signal re-runs the diff above against `#previous`, so only properties that actually changed touch the DOM.

## `toCssPropertyName()`

- Custom properties (`--*`) pass through unchanged.
- camelCase → kebab-case (`fontSize` → `font-size`) for `setProperty`.

## Element typing

`part.element` is treated as `HTMLElement | SVGElement` so `.style` is available (only meaningful
on elements that support inline `style`).

## Related reading

- [`README.md`](./README.md): public API.
- [`../class-map/`](../class-map/): `classMap` (same protocol, `classList`).
- [`../directive.ts`](../directive.ts): `Directive`, `PartType`, `noChange`, `staticText`.
- [`../signal-args.md`](../signal-args.md): signal arguments.
- [`../structure/map/plan.md`](../structure/map/plan.md): child directive using `renderWith()`.
- [`../unsafe-html/`](../unsafe-html/): `unsafeHtml()` child directive.
