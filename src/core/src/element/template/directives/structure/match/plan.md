# `match` — plan

Status: implemented. Shared design: [`../plan.md`](../plan.md). User docs: [`README.md`](./README.md).

## API

```ts
match(value, [[predicate, () => ..], ...], fallback?, options?)
```

- `value`: a `ReadableSignal` of any value. A plain value throws.
- `fallback`: optional, `null` accepted. Omitted renders nothing.
- `options.cache`: default **`true`**.

## Why cache is on

Same as `switchCase`: tab or state switching. Opt out with `{ cache: false }`.

## Why a separate function

`switchCase` keys on object keys, so it cannot express ranges, objects or several conditions. Predicates can. It is
the counterpart of C#'s switch expression with relational and `when` patterns, written as functions. It does not
replace `switchCase`: predicates give up the exhaustiveness check.

## Selection

| | |
|---|---|
| `key` | index of the first predicate that accepts, or `-1` |
| `branch(key)` | that case's callback, or `fallback` (or `undefined`) for `-1` |

The key is the **index**, not the value: `3` and `5` both selecting "few" are the same branch, so a signal moving
between them renders nothing.

## Decisions

| Question | Answer |
|---|---|
| Order | first accepting predicate wins |
| Signals read by a predicate | dependencies of the key `computed`; a change re-selects |
| Several signals | pass `computed(() => ...)` as the source |
| Unmatched, no fallback | renders nothing, no error |
| Exhaustiveness | none; use `switchCase` for a union |

## Tests ([`match.test.ts`](./match.test.ts))

- First accepting predicate, fallback, nothing.
- Several accepting predicates: the first wins.
- Signal moving within one range: callback not re-run; moving out of it switches.
- A signal read by a predicate re-selects.
- Cache on by default (input value kept); `{ cache: false }` rebuilds.
- Attribute position throws, naming `match`.
- A value that is not a signal throws, naming the function.
