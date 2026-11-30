# `switchCase` — plan

Status: implemented. Shared design: [`../plan.md`](../plan.md). User docs: [`README.md`](./README.md).

## API

```ts
switchCase(value, { a: () => .., default?: () => .. }, options?)
```

- `value`: a `ReadableSignal` of a string or number. A plain value throws.
- `options.cache`: default **`true`**.

## Why cache is on

Typical use is tab or state switching, where input values, scroll and element state should survive a switch away and
back. Opt out with `{ cache: false }` for heavy or rarely revisited cases.

## Why the object form

Chosen over Lit's `choose` tuple form (`[[value, () => ..]]`):

| | Object | Tuple |
|---|---|---|
| Exhaustiveness over a union | yes | no |
| Reads like `case` / `default` | yes | no |
| Case value types | string, number | any |
| Ranges, objects | no, use `match` | no |

Exhaustiveness is the reason.

## Typing

```ts
type SwitchCases<K extends string | number> =
  | Record<K, Branch>                                     // every member of K has a case
  | (Partial<Record<K, Branch>> & { default: Branch });   // any cases, `default` required
```

`K` is inferred from the value. A missing case without `default` is a compile error. Verified by a
`// @ts-expect-error` in the test file; Vitest does not typecheck, so `npm run typecheck` is the real check.

## Selection

| | |
|---|---|
| `key` | `String(value)` if it is an own key of `cases`, else a `DEFAULT` symbol |
| `branch(key)` | `cases.default` for `DEFAULT`, else `cases[key]` |

## Decisions

| Question | Answer |
|---|---|
| Lookup | `Object.hasOwn`, so `'toString'` is not a case |
| Reserved key | `default`; a real case named `'default'` needs `match` |
| `default` sentinel | a symbol, so no case name can collide with it |
| Numbers | matched as `String(value)`, so `2` selects `'2'` |
| Symbols as values | unsupported; `K` is `string \| number` |
| Unmatched, no `default` | renders nothing, no error |
| Predicates, ranges, objects | not here; `match` |

## Tests ([`switch-case.test.ts`](./switch-case.test.ts))

- Named case, `default`, nothing; union with all cases.
- Inherited key (`'toString'`) falls to `default`.
- Number matches its string case name.
- Signal: slot switches, only the used cases' callbacks run, other cases are not built.
- Cache on by default (input value kept); `{ cache: false }` rebuilds.
- Type test: all cases compile, missing case is an error, `default` covers the rest.
- Attribute position throws, naming `switchCase`.
- A value that is not a signal throws, naming the function.
