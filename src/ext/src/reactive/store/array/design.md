# Signal array — internal design

How `stateArray()` in [`main.ts`](./main.ts) is implemented. For usage, see [`README.md`](./README.md).

## Module layout

| File | Role |
| --- | --- |
| [`main.ts`](./main.ts) | `stateArray`: the editable array and its mutators (`ItemNode` / `readValue` live in [`../node.ts`](../node.ts)) |
| [`types.ts`](./types.ts) | `ReadonlyStateArray`, `StateArray`, `KeyedStateArray`, `StateArrayOptions` |
| [`read-side.ts`](./read-side.ts) | The reads, `length`, `at`, rows for `map()`, `filter` / `toSorted` / `map`; shared with derived arrays |
| [`keyed.ts`](./keyed.ts) | `byKey`, `upsert`, `upsertMany`, `removeKey(s)` and the key checks `set` / `push` / `splice` share |
| [`index.ts`](./index.ts) | Re-exports |
| [`array.test.ts`](./array.test.ts) | Behavior and granularity tests |

## Data model

One signal plus derived reads:

1. **`nodes: State<N[]>`** — holds the ordered list of item **node references**. Structural
   mutators (`push`, `splice`, ...) edit this array **in place** via `mutate()` and then
   `nodes.set(sameArray)`; equality is always false so this still notifies. Only `set()` swaps in
   a **new** array.
2. **`()`** — `computed(() => nodes.get())` is the callable `StateArray`. In-place edits recompute to
   the same instance, so the core's equality cutoff (see
   [`../../signal/computed-lazy.md`](../../signal/computed-lazy.md)) stops them; only `set()` gets through.
3. **`get({ structure: true })`** — reads `nodes.get()` directly: every structural change.
4. **`get({ depth: 'all' })`** — `computed(() => nodes.get().map(readValue))`: structure plus every item, recursively. `{ depth: n }` for
   `n >= 1` is the same read through `readMember` (see [`depthRead`](../node.ts)), cached per `(n, structure)`: a leaf item is
   tracked, since `item.set(v)` replaces the item at that index; an object / array item only when `n >= 2`, or, at the last
   level, for its membership with `structure`.

Item nodes are opaque except for `ItemNode<T>` (`()`, `.peek()`, `.set()`). `state` passes
`(item) => store(item)` so elements can be branches or leaves.

`[i]` is a `Proxy` `get` trap returning `nodes.peek()[i]` (untracked).

## `readValue(node)`

Reads a node's plain value, tracked: `node.get({ depth: 'all' })` if present (nested `StateArray`), else `node()`.
Used by the deep read, by object branches in [`../main.ts`](../main.ts), and by attribute reflection, since
a `StateArray`'s `()` yields nodes, not values.

## `mutate(fn)`

Shared path for all structural edits:

```ts
const list = nodes.peek();
const result = fn(list);
nodes.set(list);
return result;
```

`.peek()` on the node list avoids registering a dependency when only **return values** of mutators
(e.g. `pop()`'s removed value) are needed inside an effect that already read the collection.

## `set(values)` semantics

Builds a new node array by index:

- `i < prev.length` → `prev[i].set(values[i])` and reuse `prev[i]` (same node identity, new value).
- `i >= prev.length` → `makeItem(values[i])`.
- Trailing old nodes are dropped.

This matches "replace array contents" while preserving per-index subscriptions, and the new array
instance is what notifies `()`.

## `at(index)` and `length`

- `at` uses one cached `computed` per requested index that reads `nodes.get()` and indexes, so dependents
  only re-run when the node at that index changes (default `Object.is`), not on every structural edit.
- Negative indices (`length + index`) are deliberately not normalized to positive ones: `-1` follows
  the last slot as length changes, so it gets its own cache entry. Normalizing would need an untracked
  length (stale) or a tracked one (defeats the cache).
- `length` is `computed(() => nodes.get().length)` — does **not** read item values, only structure.

## Keyed access

With a `key` option, `index` maps key to node. It is built lazily from `nodes.peek()` and dropped in `commit()`, the one
place that writes `nodes` (`set()` and `mutate()`), before the notification, so a reader never sees a stale index.
`byKey(k)` is one cached `computed` per key that reads `nodes.get()` and looks `k` up in the index: like `at(i)` it only
re-runs its dependents when the node changes. `upsertMany` validates (no repeated key, no node values for existing keys),
`set`s existing nodes in place (no structural notification), and appends the new nodes in one `mutate`. `removeKeys`
removes from the highest index down inside one `mutate`, so each recorded `Remove` index is valid for `map()`. Note: the
splice must not be an argument of `changeLog?.record(...)`, because `?.` skips evaluating its arguments when there is no
log.

## Integration with `state`

In [`../main.ts`](../main.ts), `Array.isArray(value)` dispatches to:

```ts
stateArray(value, (item) => store(item, signalOptions));
```

`Store<T>` when `T` is an array type resolves to `StateArray<U, Store<U> & ItemNode<U>>`.

Branch `.set({ key: array })` forwards the array to `child.set(array)` on a `StateArray` child
(whole-value replace, not `DeepPartial` index patches).

Parent branch `computed` reads `readValue(children[key])`, i.e. the `{ depth: 'all' }` read for array children, so any
item or structure change dirties the parent object snapshot.

## Notification sketch

```
item.set(v)     →  item notifies  →  deep read dirty  →  parent branch computed (if any)
push/splice/... →  nodes notifies →  structure and depth reads, length, at(i) dirty; () cut off (same instance)
set(values)     →  new nodes array →  all of the above, including ()
effect on at(i) →  depends on nodes + item i only (not sibling items' values)
```

## Type notes

- `ItemNode.set(value: any)` avoids coupling to `Signal` vs branch `DeepPartial` set signatures.
- Generic `N extends ItemNode<T>` allows `Store` element nodes with extra properties.
