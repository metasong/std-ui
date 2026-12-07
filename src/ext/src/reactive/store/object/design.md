# Signal object — internal design

How `stateObject()` in [`main.ts`](./main.ts) is implemented. For usage, see [`README.md`](./README.md).

## Data model

1. **`members: State<Record<string, N>>`** — the member nodes by key, with `equals: () => false`.
   `delete` edits the record **in place** and then `members.set(sameRecord)`; a membership change
   from `set()` (new key, clear, restore) swaps in a **new** record.
2. **`()`** — `computed(() => members.get())`. In-place edits recompute to the same instance and are
   cut off by `Object.is`; only a new record gets through.
3. **`get({ structure: true })`** — reads `members.get()` directly: every membership change.
4. **`get({ depth: 'all' })`** — `computed` building `{ [key]: readValue(member) }`, or the empty value when cleared. `{ depth: n }` for
   `n >= 1` builds the same value with `readMember` (see [`depthRead`](../node.ts)), cached per `(n, structure)`.
5. **`empty`** — `false`, or `{ value: undefined | null }` after `set(undefined | null)`. A plain
   variable is enough: every change to it is paired with a new `members` record, which notifies.

## `set(partial)`

- `undefined` / `null` → set `empty`, swap in a copied record (no-op if already that empty value).
- object → if cleared, un-clear and swap in a copied record; for each entry, an existing member
  gets `member.set(value)`, an unknown key gets `makeMember(value)` in a copied record.
- Only swap the record when membership changed, so a patch of existing members notifies just those
  members and untouched siblings keep their deep value identity.

## `at(key)`

One cached `computed` per requested key reads `members.get()` and returns the member under that key (or `undefined`,
also while `empty`). `members` notifies on every membership edit, which re-checks each cached key cheaply; the default
`Object.is` equality cuts off, so a reader re-runs only when the node under its key changes. A `rawObject` has no `at()`
(its members are bare values), so it does not reserve the name.

## Member access

A `Proxy` `get` / `has` trap returns `members.peek()[key]` (untracked) when `key` is an own member
and not an API name (`set`, `update`, `peek`, `delete`).
