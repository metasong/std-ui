# `map` — plan

Status: implemented, all steps. `mapByKey` is removed. User docs: [`README.md`](./README.md). Sibling design: [`../plan.md`](../plan.md) (same effect and retarget model).

## Goal

One list directive, `map`, that re-renders only the list region when its source changes, never the host template.
It replaced `mapByKey`. Two row models behind one name, chosen by the source:

| Source | Row identity | Row callback gets | Update model |
|---|---|---|---|
| any `ReadableSignal<readonly T[]>` (index mode) | position | plain item, index | list effect re-runs, all rows re-evaluated |
| `RowSource<R>` such as `stateArray` (ref mode) | the row object | the object (a signal tree) | row built once; fine-grained |

## API

```ts
map<R extends object>(src: RowSource<R>, row: (item: R) => unknown, options?: MapOptions): DirectiveResult
map<T>(src: ReadableSignal<readonly T[]>, row: (item: T, index: number) => unknown, options?: MapOptions): DirectiveResult

interface MapOptions { empty?: () => unknown }
```

- No `key` option on `map`. Identity comes from the store (ref mode) or position (index mode).
- No `cache` option: keyed DOM is the cache; index mode drops rows beyond the new length.
- A source that is neither a signal nor a `RowSource` throws via `usageError`, naming `map`.

## The contract (core)

```ts
export const ROWS: unique symbol = Symbol.for('std-ui.rows');
export interface RowSource<R extends object> {
	/** Tracked read: subscribes to structure only (add, remove, reorder), never to a row's own value. */
	[ROWS](): readonly R[];
}
```

Rules, to be stated in the README:

1. The call is tracked and subscribes to structure changes only.
2. The result is ordered with distinct object references. The object is the row key.
3. Same object across calls means same row; a new object means a new row.
4. The returned array may be one instance mutated in place (`stateArray` does this). The renderer copies it.
5. `Symbol.for`, so two copies of core still interoperate.

Runtime check: `ROWS in source` selects ref mode, else `isReadableSignal`, else throw.

## `stateArray` changes (ext)

Files: [`array/main.ts`](../../../../../../../ext/src/reactive/store/array/main.ts).

- `stateArray(initial, makeItem, { key? })`. `key: (value: T) => unknown`.
- With `key`, `set(values)` reconciles by key instead of by index: same key reuses the node and writes the value;
  new key creates a node; missing key drops the node; the node array is rebuilt in the new order. `update(fn)` goes
  through `set`, so it inherits this.
- The key map is built on each `set` from `key(node.peek())`, not stored, so an edited key field cannot go stale.
- Duplicate keys in the values throw, with a dev message. `push`, `unshift` and `splice` reject a key already present.
- Without `key`: unchanged, index-based.
- Implements `RowSource<N>`: `self[ROWS] = () => nodes.get()`. Check the proxy forwards the symbol.
- A factory helper so users do not write `makeItem` by hand, for example from a plain array of objects.
- `sort`, `reverse`, `move`: not needed first, since `set(sorted)` moves nodes when `key` is given.

## Renderer

One renderer, a mode per source. Same shape as `BranchRenderer`: one `Effect` for the renderer's life, `retarget`
on each `update()`, disposed in `disconnect` and `dispose`.

- **Source effect:** reads the source (`src.get()` or `src[ROWS]()`), diffs, reconciles rows, then renders rows
  with `untrack` around the inner part updates so the list effect does not subscribe to row templates.
- **Row engine:** [`KeyedRows`](../../_lib/keyed-rows/main.ts), moved from ext to core (done, step 1) and exported
  `@internal`; ext's `virtualizer` no longer uses it (the rows are `map`'s). Index mode uses it with the position as key.
- **Copy the node array** in ref mode before diffing (rule 4).

## Row reads (the effect decision)

Rejected as the default: running `row()` untracked. A `.get()` of any signal in a row, including an outside one such
as `theme.get()`, would render once and never update. The old `mapByKey` was correct there because the call ran inside the
host effect, so untracked would be a regression.

| Mode | Where `row()` runs | A signal read inside `row()` re-renders |
|---|---|---|
| Index | inside the list effect, tracked | the whole list, never the host |
| Ref | once per new row, inside a throwaway `Computed`, then a row effect only if it read something | that row only |

**Effect per slot expression kind.** `row()` runs the template's `${...}` expressions as plain JS, so only a `.get()` made *while they evaluate* is a source. The decision after the first `get()` is `introspectSources(row).length > 0`:

| Slot expression | Example | Read while `row()` runs? | Row effect |
|---|---|---|---|
| Signal itself, child or attribute | `${todo.text}`, `class=${todo.cls}` | no, the part reads it at commit | no |
| Binding helper | `.checked=${bind(todo.done)}` | no | no |
| Event handler | `@click=${() => remove(todo)}` | no, the call happens later | no |
| Structure directive or nested `map` | `${ifElse(todo.done, ...)}`, `${map(todo.tags, ...)}` | no, they own their effect | no |
| Computed passed as a signal | `${computed(() => todo.n.get() * 2)}` | no, the part reads it | no |
| Plain value from the row object | `${todo.id}`, `${'static'}` | no | no |
| `.get()` of a signal in the expression | `${todo.text.get().toUpperCase()}` | yes | yes |
| Outside signal read | `${theme.get()}` | yes | yes |
| Read in a branch | `${todo.done.get() ? 'x' : theme.get()}` | yes, the branch taken | yes, and the sources follow the branch |
| Read before the template | ``const n = todo.n.get(); return t`...${n}` `` | yes | yes |
| `peek()` or a read inside `untrack` | `${todo.text.peek()}` | no, untracked | no, and the slot never updates; use the signal itself |

Rule of thumb: pass the signal, do not `.get()` it. A row made only of the first six kinds has no row effect at all.
**Lifecycle of a row effect:**

| Step | Action |
|---|---|
| Build | Run `row(item)` in a `Computed`, call `.get()`, check the sources. |
| Static | No sources: drop the computed. Nothing can re-run the row. |
| Reactive | Sources: attach the effect. Never downgrade it, even if a later run reads nothing. |
| Remove | Removing the row disposes the effect with its part. |

Verified on `signal-polyfill` 0.2.3: `introspectSources` is empty before the first `get()`, empty for a computed that
reads nothing or reads inside `untrack`, and has one entry for a read. So call it after the first `get()`.
## Edge cases

- A directive or computed passed as a hole reads nothing at call time, so the row counts as static.
- A plain mutable variable read in a row is stale; that was never reactive here.
- `state(array)` plus `push` does not notify. Docs point to `stateArray` for mutation, and `set` with a new array for
  plain state.
- No index in ref mode: positions move, so an index would need to be a signal. Open.

## Steps

1. **Row engine to core (done):** move `KeyedRows` to core, `@internal`; re-point `virtualize`; tests unchanged.
2. **Index mode** in core (done; it hands an array to an inner `ChildPart`, whose `ListRenderer` already reuses slots by index, so no new engine): renderer, directive, `map` with the signal overload; tests: grow, shrink, in-place item
   change, empty fallback, host template not re-run, retarget with a new source, non-signal throws.
3. **Contract (done):** `ROWS`, `RowSource`, ref-mode overload, node-keyed rows, row-effect-on-demand. Tests: bind-only row
   creates no row effect (counter), a `.get()` row updates only itself, a conditional read keeps working after the
   condition flips, removal stops the effect, the node array is copied.
4. **`stateArray` (done; `store()` already builds one from a plain array, so no separate factory was added):** `key` option, reconcile in `set`, duplicate checks, `RowSource`, factory helper; tests for
   reorder, refetch with the same ids, drop, duplicate throw, no-`key` behaviour unchanged.
5. **Docs and demo (done; the demo is the list section on `/structure`):** `README.md` with the two-mode table, row-read rule and `stateArray` guidance; a `/structure`
   style demo with run counters (list region only re-renders, a keyed reorder keeps input state).
6. **Retire `mapByKey` (done):** removed with its tests, docs and demo. Its callers moved to `map` over a keyed `stateArray` (`store(list, { key })`). A derived (filtered or sorted) keyed list uses `stateArray.filter(pred)` / `toSorted(compare)`: derived arrays built on the shared read side in `store/array/main.ts`, `map(fn)` (one computed leaf per source node, no index), each a read-only `stateArray`-like array that chains and that `map()` renders keyed. Callbacks get plain values. Users never see a node list or `ROWS`. The core `rows(computed)` helper stays for other sources.

7. **Structural edits (done):** the source may report what changed instead of being diffed, so an edit costs its own size, not the list's. Design, retention and the file layout: [`change-log-plan.md`](./change-log-plan.md). In short: optional `[CHANGES]` on `RowSource` returns a reader; `stateArray` keeps a lazy `ChangeLog` and gains `move`; `RefRowSet` (rows, state and order) applies ops through `KeyedRows.insert / remove / move` and falls back to its full `sync`. Tests: `map.test.ts` (a hand-made source) and `store/array/change-log.test.ts`. Demo: the structural edits block on `/structure`.

## Open

- **Core size:** `KeyedRows` is about 90 lines. Core needs a row engine for index mode anyway, and a separate
  index-only engine would duplicate the range and dispose handling, so moving it is the smaller total. Still check the
  size map after step 1. Rejected: a renderer supplied by the source (`stateArray` hands core its own renderer), which
  would only save those lines and make the renderer constructor a public contract.
- **Index in ref mode:** drop it, or pass a `Computed<number>`.
- **Per-row effect cost** for rows that read signals, at large n; an opt-out is not planned.
- **Cache of throwaway computeds** for rows that turn out reactive: reuse the computed as the row effect's body to
  avoid running `row()` twice.
