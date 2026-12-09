# Signal object (`stateObject`)

Observable reactive records for the signal tree, the object counterpart of
[`../array`](../array/README.md). Each property is its own member node (typically from
`store()`), while a separate internal signal tracks **which members exist**.

Implementation details: [`design.md`](./design.md).

| Read | Returns | Re-runs on |
| --- | --- | --- |
| `obj.get()` | plain value | replacement only: `set()` adding a key, clear, or restore |
| `obj.get({ structure: true })` | plain value | + `delete(key)` (which members exist) |
| `obj.get({ depth: 1 })` | plain value | + the value of each leaf member. A member that is an object or array is not tracked inside. |
| `obj.get({ depth: 'all' })` | plain value | + any member's value change, recursively |
| `obj.key` | member node | never (untracked) |

## Via `store()`

Any plain object on the initial value becomes a `StateObject` automatically:

```ts
import { store } from '../main.js';

const user = store({ label: 'Ada', age: 30 });
user.label.set('Grace');      // only `label` notifies
user.get({ depth: 'all' });                  // { label: 'Grace', age: 30 }
user.set({ zip: '1000' });    // adds member `zip`
user.delete('zip');           // removes it
user.get();                       // { label: 'Grace', age: 30 } (tracks replacement only)
```

## API

| Member | Role |
| --- | --- |
| `obj.get()` | Plain value; notifies only when the member record is replaced. |
| `obj.get(options?)` | Tracked plain value, like [`DepthOptions`](../../../../../core/src/reactive/signal/depth.ts): `{ structure: true }` adds membership changes, `{ depth: 1 }` also leaf members' values, `{ depth: n }` also descends `n - 1` levels into object / array members, `{ depth: 'all' }` every level. |
| `obj.peek()` | Untracked deep snapshot. |
| `obj.set(partial)` | Patch existing members, add unknown keys; `set(undefined \| null)` clears. |
| `obj.update(fn)` | `set(fn(peek()))`, returns the new snapshot. |
| `obj.delete(key)` | Remove a member; returns whether anything was removed. |
| `obj.at(key)` | Tracked member node, or `undefined` while there is none (also while the object is cleared). Re-runs only when that key appears, is deleted, or the object is replaced or cleared, not for other keys and not for a value change inside the member (read the node for that). Safe for a key that may not exist yet or that collides with an API name. The key counterpart of `list.at(i)`. |
| `obj.key` | Untracked member node. API names win over same-named members (`at` is one of them; use `obj.at('at')` or `obj._.at`). |
| `obj._.key` | Untracked member node from a members-only view with no API names. Use it when a key collides with the API (`obj._.check`); a member named `_` is `obj._._`. |
| `obj.check.validators` / `errors.get()` / `errors.all.get()` / `valid.get()` | Validation, see [`../README.md`](../README.md#validation). These names are reserved like `set` / `delete`. |
| `obj.changes.dirty.get()` / `reset(next?)` | Change tracking against the initial value, see [`../README.md`](../README.md#change-tracking-dirty-and-reset). `changes` is a reserved name. |

## Limitations

- Patching existing members does **not** replace the record, so `obj.get()` does not re-run for value
  changes; read `get({ depth: 'all' })` (or the member) for those.
- Members added at runtime are not part of the static type.

In dev builds a member whose name is an API name (`get`, `set`, `update`, `peek`, `delete`, `with`, `pipe`, `check`, `changes`, `at`, `_`) logs a one-time warning the first time obj.name is read (and gives the API), naming the escapes (`obj._.name`, `obj.at('name')`). The member still works; release builds skip the check.
