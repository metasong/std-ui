# `map` structural edits: design

Status: implemented. User docs: [`README.md`](./README.md#structural-edits). Parent design: [`plan.md`](./plan.md).

Goal: `map` over a `stateArray` applies insert / remove / move edits directly, so an edit costs its own size instead of an O(n) copy and diff. A source that reports nothing keeps the full diff.

## Decisions

- **The version signal is `nodes`.** In `stateArray`, `nodes` uses `equals: () => false`, so every mutation already notifies. No new signal: the reader's `read()` calls `nodes.get()` to track it.
- **A pull log, not a signal value and not events.**
  - A signal that carries the ops loses some when several edits land before the effect runs, and several `map`s on one array cannot share a "clear on read".
  - An event fires inside the mutator, mid-batch, and bypasses the effect scheduling `RefMapRenderer` relies on. A disconnected `map` would also miss events.
  - A log with one cursor per reader has neither problem. The signal says when, the log says what.
- **A row's identity is its node.** `map` already keys rows by node, so ops carry nodes and no key function is needed. An index is only a position.
- **Ops are ordered and sequential.** Each index refers to the list as it is after the previous ops. Unordered `{add, remove, move}` groups leave the indices ambiguous.
- **Op kinds are numeric constants** (`RowOpType`), a const object rather than an `enum`, so the code stays erasable and a hot loop compares integers.

```ts
const RowOpType = { Insert: 0, Remove: 1, Move: 2, Reset: 3, Replace: 4 } as const;

type RowOp<R> =
  | { type: Insert; index: number; items: readonly R[] }
  | { type: Remove; index: number; items: readonly R[] }
  | { type: Move; from: number; to: number; count?: number } // count defaults to 1; `to` indexes the list without the moved rows (splice semantics)
  | { type: Reset }
  | { type: Replace; index: number; items: readonly R[]; replaced: readonly R[] }; // other objects, same identity: DOM kept, row re-rendered

interface RowChangeReader<R> {
  read(): RowOp<R>[] | null; // null = cannot replay, diff the whole list
  release(): void;
}
```

## Where it lives

| Piece | File |
|---|---|
| `CHANGES`, `RowOpType`, `RowOp`, `RowChangeReader`, optional `[CHANGES]` on `RowSource` | `ref-row-source.ts` (core) |
| `RefMapRenderer`: the structure effect, the reader, the choice of `apply` or `sync` | `ref-renderer.ts` |
| `RefRowSet`: rows, per-row state and order; `sync` (full diff), `apply` (ops), the empty row | `ref-row-set.ts` |
| `KeyedRows.insert / remove / move`, keyed, next to `update()` | `_lib/keyed-rows/main.ts` |
| `ChangeLog`: ops, cursors, trim, size guard | `ext/.../store/array/change-log.ts` |
| `stateArray`: records ops in each mutator, `move`, `[CHANGES]` | `ext/.../store/array/main.ts` |

`KeyedRows` takes keys, not indexes. It holds no row order, so `RefRowSet` keeps the list and turns an op's index into a key.

## What records what

`push` and `unshift` record an insert; `pop`, `shift`, `remove` and `clear` a remove; `splice` a remove then an insert; `move` a move; `set()` and `update()` a reset. A keyed raw list (`store(list, { depth: 0, structure: true, key })`) is the exception: its `set()` diffs old against new by key (`key-diff.ts`) and records insert / remove / move / replace ops, falling back to a reset past 64 ops, and a `splice` that swaps items of the same keys records a replace. `RefRowSet.apply` handles a replace by re-keying the row's DOM and rendering the new object into it. Derived arrays (`filter`, `toSorted`, `map`) and `rows()` have no `[CHANGES]`, so they are diffed.

## Retention

- The `ChangeLog` is created by the first reader, so an array no `map` follows builds no log and no op objects (`log?.record(...)` skips its arguments).
- With no readers, `record()` does nothing.
- Each reader has a cursor. Ops older than the slowest cursor are dropped, so a log nobody reads holds nothing.
- Size guard: past `max(32, list length)` ops the log is dropped and every reader's next `read()` returns `null`, since replaying more ops than the list holds costs more than one diff.
- A `reset` in the replayed ops also returns `null`.
- `map` releases its reader on `disconnect` and `dispose`. A reconnect rebuilds, so it does a full `sync` and takes a new reader.

## `map` side

- On each effect run: `reader.read()` (the tracked read), then `apply(ops)` when not rebuilding, else `sync` with a copy of `[ROWS]()`.
- `apply` removes the empty row first, replays the ops, and adds the empty row back if the list ended empty.
- The development duplicate-row check runs on `sync`, and on each inserted row in `apply`.

## Tests and demo

- `store/array/change-log.test.ts`: each mutator's ops, cursors, `set()` and falling behind return `null`, `move` bounds, derived arrays have no log, `map` DOM identity, empty row, and a 300-step random-edit check against the array.
- `map/map.test.ts`: a hand-made source that reports ops, so `RefRowSet.apply` is tested without ext.
- Demo: the structural edits block in `demo/pages/structure/sections/list-section.ts`.

## Risks

- A reader never released pins the log; the size guard bounds it.
- Ops and DOM drifting apart; the random-edit test guards it.
- Mutators run inside effects use `peek`, so recording never reads tracked state.
