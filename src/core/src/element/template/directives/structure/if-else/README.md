# `ifElse`

Renders one of two branches by truthiness. Shared behaviour (signals, cache, which function to pick) is in the
[structure README](../README.md).

```ts
import { t, ifElse } from '@std-ui/core';

t`${ifElse(this.loggedIn, () => t`<x-home></x-home>`, () => t`<x-login></x-login>`)}`;

// if only: no else renders nothing
t`${ifElse(this.error, () => t`<p class="err">${this.error.get()}</p>`)}`;
```

```ts
ifElse(cond, then, otherwise?, options?)
```

| Parameter | |
|---|---|
| `cond` | A signal. Pass the signal itself, not `cond.get()`; derive one with `computed(() => ...)`. A plain value throws. |
| `then` | `() => value`, built only when `cond` is truthy. |
| `otherwise` | Optional `() => value` (or `null`), built only when `cond` is falsy. Omitted: renders nothing. |
| `options.cache` | **Default `false`.** `true` keeps the DOM of the branch that is switched away from. |

## Cache

Off by default: there is usually one real branch and a placeholder, so there is little to keep. Switching branches
discards the old DOM and rebuilds it when selected again. Pass `{ cache: true }` for a tab-like toggle where inputs,
focus and scroll should survive; see the consequences in the [structure README](../README.md#cache-defaults).

```ts
ifElse(this.expanded, () => t`<x-editor></x-editor>`, () => t`<p>Collapsed</p>`, { cache: true })
```

## Truthiness

`Boolean(cond)` decides, so `0`, `''`, `NaN`, `null`, `undefined` and `false` all select `otherwise`, and none of them
is ever rendered as text. This is the difference from `cond && t\`...\``, which would show a bare `0`.

## `else if`

The else is a callback, so a nested `ifElse` is only built when reached:

```ts
ifElse(a,
  () => t`<p>A</p>`,
  () => ifElse(b, () => t`<p>B</p>`, () => t`<p>C</p>`))
```

Use nested `ifElse` when each level tests a different signal. For three or more branches on one value, use
[`match`](../match/README.md).

## Position

Only valid in child positions. An attribute, property or element binding throws, naming `ifElse`.

Implementation: [`main.ts`](./main.ts), on the shared [renderer](../branch/renderer.ts). Plan: [`plan.md`](./plan.md).
