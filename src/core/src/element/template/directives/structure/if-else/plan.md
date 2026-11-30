# `ifElse` — plan

Status: implemented. Shared design: [`../plan.md`](../plan.md). User docs: [`README.md`](./README.md).

## API

```ts
ifElse(cond, then, otherwise?, options?)   // then / otherwise: () => value
```

- `cond`: a `ReadableSignal`; a plain value is a type error and throws. Derive one with `computed(() => ...)`.
- `otherwise`: optional, `null` accepted. Omitted renders nothing.
- `options.cache`: default **`false`**.

## Why cache is off

It usually has one meaningful branch and a placeholder. Keeping the placeholder's DOM gains nothing, and a cached
branch keeps its effects and listeners running while hidden. Opt in with `{ cache: true }` for a tab-like toggle.

## Selection

| | |
|---|---|
| `key` | `Boolean(cond)` |
| `branch(key)` | `then` when true, `otherwise` (or `undefined`) when false |

`0`, `''`, `NaN`, `null`, `undefined` and `false` are all `false`, so nothing leaks as text.

## Decisions

| Question | Answer |
|---|---|
| `else if` | nest `ifElse` in the else callback; built only when reached. For 3 or more, `match` |
| Truthiness vs strict boolean | truthiness, to match `cond ? a : b` and avoid the `0` footgun of `&&` |
| Name | `ifElse`: `if` is reserved, and `when` would be a second name for the if-only form |

## Tests ([`if-else.test.ts`](./if-else.test.ts))

- then / otherwise / nothing as the signal changes.
- Signal change: slot switches, host template runs once, branch callback runs once.
- Signal change that selects the same branch: callback not re-run.
- `0`, `''`, `NaN`, `null`, `undefined`: select the else and leak no text.
- Signal read inside a branch re-renders it in place (signal condition).
- Cache off by default: input value lost; `{ cache: true }`: kept.
- Removed: no further updates.
- Attribute position throws, naming `ifElse`.
- A value that is not a signal throws, naming the function.
