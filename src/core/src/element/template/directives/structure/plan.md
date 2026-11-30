# Structure directives: shared plan

Status: implemented (renderer, three directives, tests, READMEs, exports). Not done: a demo with run counters, and a
perf check. Per-function plans: [`if-else/plan.md`](./if-else/plan.md), [`switch-case/plan.md`](./switch-case/plan.md),
[`match/plan.md`](./match/plan.md). User docs: [`README.md`](./README.md). Rationale against a plain ternary:
[`why-structure-directives.md`](./why-structure-directives.md).

## Why

A plain ternary in `template()` reads its signal inside `template()`, so every change re-runs the whole function and
every `${...}` expression ([signal-binding-plan.md](../../signal-binding-plan.md)). A branch directive that is given
the signal itself can own one effect and patch one slot, and can keep switched-out branches alive.

## Shared API

```ts
opts = { cache?: boolean }   // last argument of all three
```

- The source is a `ReadableSignal`, always. A plain value is a type error and throws at runtime. Derived conditions are a `computed`.
- Branches are callbacks, so only the active one is built.
- Cache defaults: `ifElse` off, `switchCase` and `match` on.
- Nothing selected renders nothing. It does not throw, unlike C#.

## Shared core

One internal renderer, `BranchRenderer`, used by all three. Each directive supplies a `BranchSpec`:
`key(value)` names the selected branch and `branch(key)` returns its callback (or `undefined`).

Like [`cache`](../cache/index.ts), each directive returns `renderWith(BranchRenderer, spec)`. `ChildPart` does not
change.

### Why the directive owns the effect

`ChildPart` only follows a signal that is itself the bound value ([child-part.ts](../../parts/child-part.ts)
`hasSignal(values)`). A signal inside directive arguments is invisible to it, and `update()` runs inside the host's
template effect, so reading the signal there would subscribe the whole template. The renderer must read it untracked
and subscribe itself.

### Renderer behaviour

- **Inner part:** the renderer owns a `ChildPart` on a comment it inserts before its `anchor`. Branch results go
  through it, and with `cache: true` they go through `cache(result)`. Cache is reused, not reimplemented.
- **One path:**
  1. `key = computed(() => spec.key(source.get()))`. A `computed` skips equal values, so a change that keeps the same
     branch does nothing.
  2. One effect reads `key` and runs the branch tracked, then `inner.update([result])`. Signals read inside a branch
     re-render only that branch, in place, via `updateParts`.
- **One effect for the renderer's life.** The first `update()` creates it; every later `update()` calls `Effect.retarget(action)`,
  which swaps the body, drops the old dependencies and runs the new body synchronously. It is needed because the host
  re-runs `template()` with fresh callbacks, which may close over other signals. A new key `computed` is made each time,
  since the key function can capture other values too.
- **Teardown:** `dispose()` stops the effect, disposes the inner part, removes the marker. `disconnect()` stops the
  effect and forwards to the inner part.

## Shared decisions

| Question | Answer |
|---|---|
| Cache key | the inner part wraps the result in `cache()`, which keys on `TemplateResult.strings`, not on the branch key. Two branches returning the same literal share one entry |
| Source type | a signal only. Rejected: a plain value (a second path with different cost: arm reads re-ran the whole host) and a getter callback (a function value is ambiguous; `computed(() => ...)` does the same). A non-signal throws, naming the function. Full reasoning: [`signal-only-source.md`](./signal-only-source.md) |
| Unmatched, no default | renders nothing, no warning |
| Non-child position | throw, via [assert-child-part.ts](../assert-child-part.ts) |
| Function in a child position | stays a dev warning; a branch must be inside one of these directives |
| Public type names | `Branch` and `Source` stay internal; exported are `MatchCase`, `StructureOptions`, `SwitchCases` |

## Files

```
directives/
  structure/
    plan.md                           this file
    README.md                         overview, cache defaults, signals, which one
    signal-only-source.md             decision record: why the source is a signal only
    why-structure-directives.md   rationale; moved here from directives/
    index.ts                          re-exports ifElse, switchCase, match
    types.ts                          Branch, Source, StructureOptions
    branch/                           shared and internal: renderer.ts, directive.ts
    if-else/                          index.ts, main.ts, README.md, plan.md, if-else.test.ts
    switch-case/                      same, plus the exhaustiveness type test
    match/                            same
    map/                              plan only so far: plan.md
  index.ts                            + export from ./structure/index.js
  cache/                              stays where it is
src/core/src/index.ts                 + exports (`cache` was missing from the core index; added)
```

Layout and docs follow [cache/](../cache/).

## Steps

1. **Renderer** `branch/renderer.ts`, tested through `ifElse`: signal source, same-key skip, teardown, non-signal throws.
2. **`ifElse`**, then docs. Demo page with run counters: `demo/pages/structure` (`/structure`).
3. **`switchCase`**, **`match`**: see their plans.
4. **Exports** in `directives/index.ts` and core `index.ts`.
5. **Docs:** READMEs per function, and the `if` / `switch` sections of
   [why-structure-directives.md](./why-structure-directives.md).

## Open

- **Inactive cached branches keep effects.** Same limitation as [`cache`](../cache/design.md). Pausing them needs a
  signal-binding feature that does not exist; out of scope for now.
- **Per host re-render a directive still creates a key `computed` and runs its branch.** Measured with 50 directives in one
  template: about 0.2 ms per host re-render both when the effect was rebuilt and when it is retargeted, within noise, so
  `retarget` saves allocations that do not show at this scale. Revert it if it ever looks like not worth the extra method.
