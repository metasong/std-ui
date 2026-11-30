# `switchCase`

Renders the case named by a value, like a `switch` with `case` and `default`. Shared behaviour (signals, cache, which
function to pick) is in the [structure README](../README.md).

```ts
import { t, switchCase } from '@std-ui/core';

t`${switchCase(this.phase, {
  loading: () => t`<x-spinner></x-spinner>`,
  error: () => t`<p>Failed</p>`,
  default: () => t`<x-view></x-view>`,
})}`;
```

```ts
switchCase(value, cases, options?)
```

| Parameter | |
|---|---|
| `value` | A signal of a string or number. Pass the signal itself, not `value.get()`. A plain value throws. |
| `cases` | An object of `name: () => value`, plus an optional `default`. Only the matching callback is built. |
| `options.cache` | **Default `true`.** `false` rebuilds a case each time it is selected. |

## Cache

On by default: this is typically tab or state switching, where input values, scroll and element state should survive
a switch away and back. Pass `{ cache: false }` for rarely revisited or heavy cases, or when a case must start fresh;
see the consequences in the [structure README](../README.md#cache-defaults).

```ts
switchCase(this.phase, { loading: () => t`<x-spinner></x-spinner>`, ready: () => t`<x-view></x-view>` }, { cache: false })
```

## Exhaustiveness

With a union type and no `default`, every member needs a case. A missing one is a compile error, so adding a member
to the union breaks every `switchCase` over it until the new case is handled.

```ts
type Phase = 'loading' | 'error' | 'ready';

switchCase(phase, { loading: () => 'l', error: () => 'e', ready: () => 'r' });  // ok

switchCase(phase, { loading: () => 'l', error: () => 'e' });
//                 ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~ error: property 'ready' is missing

switchCase(phase, { loading: () => 'l', default: () => 'd' });                   // ok: default covers the rest
```

How it works: `SwitchCases<K>` is a union of two shapes, and an object has to fit one of them.

```ts
Record<K, Branch>                                     // every member of K has a case
| (Partial<Record<K, Branch>> & { default: Branch })  // any cases, but `default` is required
```

`K` is inferred from the value you pass. A plain `string` has no finite set of members, so `switchCase<string>(...)`
cannot be exhaustive and you normally give it a `default`.

The type is checked by [`switch-case.test.ts`](./switch-case.test.ts) with a `// @ts-expect-error` on the missing
case. Vitest does not typecheck, so the real check is `npm run typecheck`: it fails if `SwitchCases` is loosened and
the line starts to compile.

## Matching rules

- Case names are object keys, so `value` is matched as `String(value)`: `2` selects the case named `'2'`. Strings and
  numbers only; for other types use [`match`](../match/README.md).
- Own keys only: a value of `'toString'` does not select `Object.prototype.toString`, it falls to `default`.
- Nothing matches and there is no `default`: renders nothing, no error. This differs from C#, which throws.
- `default` is the fallback key. A real case named `'default'` needs `match`.
- A change that selects the same case renders nothing.

## Position

Only valid in child positions. An attribute, property or element binding throws, naming `switchCase`.

Implementation: [`main.ts`](./main.ts), on the shared [renderer](../branch/renderer.ts). Plan: [`plan.md`](./plan.md).
