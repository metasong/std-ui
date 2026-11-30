# Structure directives: `ifElse`, `switchCase`, `match`, `map`

Conditional rendering in a child position. Each takes a **signal**, and each branch is a callback, so only the
selected one is built. For a static value use a plain expression (`? :`, `switch`); see
[`why-structure-directives.md`](./why-structure-directives.md).

| Function | For | Docs |
|---|---|---|
| `ifElse(cond, then, otherwise?, options?)` | one condition, two branches | [`if-else/README.md`](./if-else/README.md) |
| `switchCase(value, cases, options?)` | one value, discrete states; exhaustive over a union | [`switch-case/README.md`](./switch-case/README.md) |
| `match(value, [[predicate, branch]], fallback?, options?)` | ranges, objects, several conditions | [`match/README.md`](./match/README.md) |
| `map(source, row, options?)` | a list; keyed rows for a `stateArray` | [`map/README.md`](./map/README.md) |

```ts
import { t, ifElse, switchCase, match } from '@std-ui/core';

t`${ifElse(this.loggedIn, () => t`<x-home></x-home>`, () => t`<x-login></x-login>`)}`;

t`${switchCase(this.phase, {
  loading: () => t`<x-spinner></x-spinner>`,
  error: () => t`<p>Failed</p>`,
  default: () => t`<x-view></x-view>`,
})}`;

t`${match(this.score, [[s => s >= 90, () => t`A`], [s => s >= 80, () => t`B`]], () => t`C`)}`;
```

Why these exist (`map` is the list one, with its own docs): [`why-structure-directives.md`](./why-structure-directives.md).

## Cache defaults

Every function takes `{ cache }` as its last argument. **The defaults differ.**

| Function | `cache` default | Why |
|---|---|---|
| `ifElse` | **`false`** | Usually one real branch and a placeholder; nothing worth keeping. |
| `switchCase` | **`true`** | Tab or state switching, where input values, scroll and element state should survive. |
| `match` | **`true`** | Same as `switchCase`. |

With cache on, the DOM of a branch that is switched away from is kept and re-inserted when it is selected again (this
is [`cache`](../cache/README.md), keyed by the branch's template literal). Consequences, so pick on purpose:

- **State survives**: inputs, focus, scroll, open dialogs. Pass `{ cache: false }` when a branch must start fresh.
- **Hidden branches stay alive**: their effects and listeners keep running, and there is no eviction. Pass
  `{ cache: false }` for rarely revisited or heavy branches.
- **Same literal, one entry**: two branches that return the same `t` literal share one cached entry.

With cache off, switching to another template discards the old DOM and rebuilds it on the way back.

## The source is a signal

The first argument must be a signal (`ifElse(this.on, ...)`), never its value. The directive owns one effect and one
`computed`: it reads the signal there, so `template()` and the other `${...}` expressions are not re-run, and a change
that selects the same branch renders nothing.

```ts
ifElse(this.on, ...)            // ok: the slot follows the signal
ifElse(this.on.get(), ...)      // type error, and a runtime error naming ifElse
```

A plain value throws: a value read with `.get()` in `template()` makes the whole template depend on it, which is the
cost these directives exist to avoid, and the directive cannot follow it on its own. Why a signal only, and what was
rejected: [`signal-only-source.md`](./signal-only-source.md).

**Derived conditions** are a `computed`. Prefer one made once, for example a field; one made inside `template()` also works:

```ts
readonly canEdit = computed(() => this.user.get() && !this.locked.get());
// template()
ifElse(this.canEdit, () => t`<x-editor></x-editor>`)
```

**What re-runs on a change**

| Change | What re-runs |
|---|---|
| the source selects another branch | the directive's effect: the new branch is built, nothing else |
| the source changes but selects the same branch | nothing |
| a signal read inside the selected branch (`.get()`) | the directive's effect: that branch re-renders in place; the host does not |
| a signal bound inside the branch (`${this.count}`) | that binding only |
| a signal read by a `match` predicate | the directive's effect: the predicates run again |

Only the selected branch counts. Each effect run replaces the dependency list, so signals that only an earlier branch
read stop triggering anything once another branch is selected.
## Which one

| Case | Use |
|---|---|
| 1 condition | `ifElse` |
| 2 conditions | nested `ifElse`, or `match` |
| 3 or more | `match` |
| One value, discrete states | `switchCase` |
| Different signals per branch | nested `ifElse`, or a `computed` over them |

Only valid in child positions; an attribute, property or element binding throws.

## Implementation

All three reduce to a `BranchSpec` ([`branch/renderer.ts`](./branch/renderer.ts)): `key(value)` names the selected
branch, `branch(key)` returns its callback. `BranchRenderer` renders through an inner `ChildPart`, wrapping the result
in `cache()` when cache is on. It reads the signal in its own effect: `ChildPart` only follows a signal that is itself
the bound value, and a directive's `update()` runs inside the host's template effect, so reading the argument there
would subscribe the whole template. A `computed` over `key` skips changes that select the same branch.

The effect lives as long as the renderer. Each time the host re-runs `template()` it is retargeted to the new callbacks
(`Effect.retarget`), which drops the old dependencies and re-runs synchronously, because the new callbacks may close over
other signals.

Plan: [`plan.md`](./plan.md), with one `plan.md` per function.
