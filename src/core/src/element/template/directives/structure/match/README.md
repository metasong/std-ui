# `match`

Renders the branch of the first predicate that accepts a value, for ranges, objects and several conditions. Shared
behaviour (signals, cache, which function to pick) is in the [structure README](../README.md).

```ts
import { t, match } from '@std-ui/core';

t`${match(this.score, [
  [s => s >= 90, () => t`<p>A</p>`],
  [s => s >= 80, () => t`<p>B</p>`],
], () => t`<p>C</p>`)}`;
```

```ts
match(value, cases, fallback?, options?)
```

| Parameter | |
|---|---|
| `value` | A signal of any value. Pass the signal itself, not `value.get()`. A plain value throws. |
| `cases` | `[predicate, () => value][]`. Order matters: the first predicate that returns true wins. |
| `fallback` | Optional `() => value` (or `null`), built when no predicate accepts. Omitted: renders nothing. |
| `options.cache` | **Default `true`.** `false` rebuilds a case each time it is selected. |

## Cache

On by default, same as [`switchCase`](../switch-case/README.md): tab or state switching, where input values, scroll
and element state should survive. Pass `{ cache: false }` for rarely revisited or heavy cases, or when a case must
start fresh; see the consequences in the [structure README](../README.md#cache-defaults).

## What it is for

| Need | Example |
|---|---|
| Ranges | `v => v >= 10 && v < 100` |
| Objects | `u => u.role === 'admin'` |
| Several conditions | `u => u.active && u.verified` |
| Mixed types | a value that is `null`, a string or a number |

For discrete string or number states, [`switchCase`](../switch-case/README.md) is better: it is exhaustive over a union
type, `match` is not.

## Signals

- The branch is identified by the **index** of the accepting predicate, not by the value. A signal moving from `3` to
  `5` while both select the "few" case renders nothing.
- A signal that a predicate reads is a dependency too: when it changes the predicates run again.
  ```ts
  match(count, [[v => v < limit.get(), () => t`<p>under</p>`]], () => t`<p>over</p>`)  // re-selects when `limit` changes
  ```
- `match` takes one source. To test several signals, pass `computed(() => ...)` as the source.

## `else if` chain

```ts
match(score, [
  [s => s >= 90, () => t`<p>A</p>`],
  [s => s >= 80, () => t`<p>B</p>`],
], () => t`<p>C</p>`)
```

One effect covers the whole chain, where nested [`ifElse`](../if-else/README.md) makes one per built level.

## Position

Only valid in child positions. An attribute, property or element binding throws, naming `match`.

Implementation: [`main.ts`](./main.ts), on the shared [renderer](../branch/renderer.ts). Plan: [`plan.md`](./plan.md).
