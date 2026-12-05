# Signal tree — internal design

How `store()` in [`main.ts`](./main.ts) is implemented. For usage and API, see [`README.md`](./README.md).

## Module layout

| File | Role |
| --- | --- |
| [`main.ts`](./main.ts) | `state`, `DeepPartial`, `Store`: dispatch to array / object / leaf |
| [`node.ts`](./node.ts) | `ItemNode` (child contract), `readValue` (plain-value read of any node), change tracking (`dirty` / `reset`) |
| [`../features/check/`](../features/check/) | Validation (a feature, now beside `store/`): lazy `node.check` and its aggregates (see [`../features/check/design.md`](../features/check/design.md)) |
| [`array/`](./array/) | `stateArray` (see [`array/design.md`](./array/design.md)) |
| [`object/`](./object/) | `stateObject` (see [`object/design.md`](./object/design.md)) |
| [`index.ts`](./index.ts) | Re-exports |
| [`tree.test.ts`](./tree.test.ts) | Behavior tests |

## Build algorithm

```ts
if (isTreeNode(value)) return value;                                    // adopt
if (!container || (depth === 0 && !structure)) return state(value, signalOptions);   // past the last level: one leaf
if (depth === 0) return Array.isArray(value) ? rawArray(value) : rawObject(value);   // structure at the last level: bare members
const child = (item) => build(item, signalOptions, depth - 1, structure);            // 'all' stays 'all'
return Array.isArray(value) ? stateArray(value, child) : stateObject(value, child);
```

`depth` and `structure` are the same [`DepthOptions`](../../../../core/src/reactive/signal/depth.ts) a read takes, counted
down one per level. [`array/raw.ts`](./array/raw.ts) and [`object/raw.ts`](./object/raw.ts) hold their members as bare
values in one `State` with `equals: () => false`, edited in place; they reuse `depthRead`, are branded as tree nodes and
carry `RAW`, which makes `childEntries` return none, so `check` / `changes` treat them as one node. They are not
`stateArray` / `stateObject` modes: those assume a node per member (`ItemNode`, `ROWS` rows keyed by node identity, which
duplicate primitives would break). `rawArray` always reports its edits (`[CHANGES]`, through the shared `ChangeLog`). With a
`key` it is also a row source (`[ROWS]`) over distinct item objects: the object is the row key, so a replaced item is a new
row and never stale. Without `key` it has no `[ROWS]`, and `map()` follows it by position (`IndexMapRenderer`), which uses
the edits to run `row(item, index)` only for the slots whose item changed.
Every tree node, including derived arrays, carries the `DEPTH_AWARE` brand, which is what `isTreeNode` and core's
`readSignal` look for: a method name could be shadowed by a member key, a symbol cannot.

`isPlainObject` requires `typeof object`, non-array, and prototype `Object.prototype` or `null`.
`null` is not an object node at runtime (despite TS `object` including `null` in `IsBranch`).

## One shape for containers

`stateArray` and `stateObject` are built the same way:

- one `Signal` of child nodes with `equals: () => false`, edited **in place** for structural
  changes (array mutators, object `delete`) and swapped for a **new instance** on replacement;
- `()` = `computed(() => children.get())` — the core's `Object.is` equality cutoff lets only a new
  instance through (see [`../signal/computed-lazy.md`](../signal/computed-lazy.md));
- the deep value = `computed` mapping each child through `readValue`;
- `get(options)` = [`depthRead`](./node.ts): no options is replacement only, `{ structure: true }` is `children.get()` (every structural change), `depth: n >= 1` a computed per `(n, structure)`
  that reads each child through `readMember` (a leaf's value, tracked; a container descended into with `n - 1`, or at the last level read
  untracked, or for its membership with `structure`). A leaf is marked with `LEAF`, since replacing a leaf is replacing the item. The
  [README](./README.md#reads-on-every-container) has a table of which node each read reaches;
- a `Proxy` for untracked child access (`list[i]`, `obj.key`).

`readValue(node)` calls `node.get({ depth: 'all' })` on a tree node (the `DEPTH_AWARE` brand) and plain `node.get()` otherwise, so
containers nest without knowing each other.

## Types vs runtime

| Concern | Runtime | Types (`IsBranch`, `DeepPartial`) |
| --- | --- | --- |
| Plain object | `StateObject` | `StateObject & Members<T>` |
| `null` / `undefined` at init | Leaf | Leaf |
| Interface-typed object | Object if plain at runtime | Object (looser than `isPlainObject`) |
| Array | `StateArray` | `StateArray` |
| Function, class instance | Leaf | Leaf (`State<T>`) |

Members added at runtime via `set()` are not reflected in the static type.

## Consumers

`createStore()` in [`../../element/decorators/field-store.ts`](../../element/decorators/field-store.ts) uses
`store()` for component field backing. Generic readers that need a plain value from any store
(`wire-reflect`, `wire-provide`, `bind`) use `readValue`.

## Notification sketch

```
leaf.set(v)              →  leaf notifies  →  ancestors' deep reads dirty  →  effects on deep reads
obj.set({ k: v })        →  only touched members notify (record unchanged)
obj.set({ newKey: v })   →  new record  →  every read
obj.delete(k)            →  in-place edit  →  structure and depth reads
obj.set(undefined|null)  →  new record + empty flag  →  every read
```
