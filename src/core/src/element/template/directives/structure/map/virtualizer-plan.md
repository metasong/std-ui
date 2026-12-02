# `map` + virtualizer — plan

Status: implemented (steps 1 to 9 below). Sibling: [`plan.md`](./plan.md) (row model),
[`change-log-plan.md`](./change-log-plan.md).

## Goal

`virtualize()` stops being a directive. Its engine becomes a headless `Virtualizer`: it computes *which* items are
visible and *where* they sit, as signals and numbers. It renders nothing and styles nothing. Markup, spacers, tables,
sticky styling and transforms are the user's. `map` renders the rows. Core gains no window contract.

```ts
const v = virtualizer({ count: () => todos.length, itemSize: 32, extraRows: 3 });

// div list: the user builds the spacers
t`<div ${v.scroller}>
	<div style=${() => `height:${v.padTop.get()}px`}></div>
	${map(slice(todos, v.range), todo => t`<div>${todo.text}</div>`)}
	<div style=${() => `height:${v.padBottom.get()}px`}></div>
</div>`;

// table: the same numbers, different tags
t`<table><tbody>
	<tr style=${() => `height:${v.padTop.get()}px`}></tr>
	${map(slice(rows, v.range), r => t`<tr>...</tr>`)}
	<tr style=${() => `height:${v.padBottom.get()}px`}></tr>
</tbody></table>`;
```

Convenience wrappers (spacer elements, one-line list) are separate, optional, and built only on this public surface.

## Layers

| Layer | Where | Role |
|---|---|---|
| `Virtualizer` | ext `directives/structure/virtualize/` | `RowModel`, `Axis`, scroll/resize binding, measuring. No DOM it creates. |
| `slice(source, range)` | core, with the store array's derived arrays (`filter`, `toSorted`) | Generic: a derived source of the items in a range signal. Knows nothing of virtualizing. |
| `map` | core, unchanged | Row identity, row effects, `KeyedRows`. |
| helpers | ext, optional | `virtualize()` and a spacer helper, written on the public surface. |

## Virtualizer surface

Inputs (options): `count` (number or signal/getter), `itemSize` (leave out for variable sizes), `lanes`, `extraRows`,
`direction`, `pin`.

Outputs, all read-only:

| Member | Meaning |
|---|---|
| `range` | `Signal<{ start, end }>`: item indexes to render (extraRows included). |
| `padTop`, `padBottom` | Signals, px: the room before and after the rendered rows, so users make their own spacers. |
| `totalSize` | Signal, px: whole list extent, for absolute layouts. |
| `offsetOf(i)`, `sizeOf(i)` | Item start and size, for transform layouts. |
| `lanes` | Signal: current lane count (a function option is re-evaluated on resize). See "Lanes". |
| `itemAt(i)` | `{ index, row, lane, start, size }`: `lane = i % lanes`, `start` and `size` are the row's. Lets users position by transform without recomputing. |
| `scroller`, `list` | Attach points: the scroll container (default: nearest scrollable ancestor, or page) and the list's leading edge. |
| `measure` | Hook that reports a rendered item's real size (variable mode). Low level: `measure(index, size)`. Convenience: an element hook that reads the size and re-measures on resize. |
| `scrollTo(i, opts)` | Replaces `VirtualizeController`. |
| `pinned` | Signal: index of the item to keep rendered even out of range, from `pin(range) => number[]`. |

How attach points and the measure hook are written in templates depends on the framework's ref/element-directive
support; settle it in the spike.

## Lanes

- Row model, unchanged: a row is up to `lanes` items; item `i` is in row `floor(i / lanes)`, lane `i % lanes`.
- `range` is in item indexes, `start` rounded down and `end` up to row boundaries, so the slice never cuts a row.
  `padTop`, `padBottom`, `offsetOf`, `sizeOf` are row based.
- The grid CSS (columns, matching `gap`, padding elements spanning all tracks) is the user's; README recipes show it.
- A function `lanes` needs the container's cross size, from the `list` attach point.
- Uniform rows only: a row is as large as its largest item. No masonry (independent lane heights, as TanStack `lanes`
  and Lit masonry do); that would be a separate mode with per-item lane and start. Not planned.
- `pin` requires `lanes` = 1; `virtualizer()` throws if both are set.
- 2D (big tables, spreadsheets): two `Virtualizer` instances, rows (vertical) and columns (horizontal), the TanStack way.
  Possible because the engine takes `count` and `direction` and renders nothing.

## What leaves the engine

| Today | After |
|---|---|
| [`Spacers`](../../../../../../../ext/src/element/template/directives/virtualize/renderer/spacers.ts) creates the two elements | Gone. Numbers out; user (or helper) renders them. |
| `StickyHeaders` applies `position: sticky` | The engine only keeps the header rendered (`pin`, `pinned`). Styling is the user's. |
| `spacerTag`, grid/flex spacing styles | Gone with the spacers; `virtualize` always renders `div` spacers. |
| `renderItem`, `keyFn` | Gone: `map`'s row callback and row identity. |
| `KeyedRows`, `#render`, `#keyOf` | Gone: `map` owns the rows. |

## Why it works with `map` as is

A range change makes the slice change; `map` runs its normal `sync`: rows still in range keep DOM and state, entering
rows are built, leaving rows are removed with their effects disposed. The window is tens of rows, so a full diff per
change is cheap. No `WindowedRowSet`, no `WindowContext`.

## Finding: effects are batched

[`Effect`](../../../../../reactive/effect/effect.ts) re-runs from a shared microtask flush; only the first run and
`retarget` are synchronous, and there is no public sync flush (`flushEffects` is a test helper). The current engine
renders, measures and corrects scroll **synchronously**, in a loop (`#refresh`, `scrollToIndex` settle passes). A
range change would reach the DOM a microtask later. This is the main risk; see the spike.

## Rules

1. `Virtualizer` creates no elements and sets no styles. Everything visual is the user's.
2. Row identity and effects stay in `map`; the slice carries the same row objects.
3. Key = row object (ref) or position (index). No `keyFn`, no `renderItem`.
4. Measuring is by an explicit hook on the row element (index known), not by order between spacers, so multi-element
   items and `<tr>` rows work.
5. Pinned rows are an index list the user can extend; the engine never decides how they look.
6. Validation (`itemSize > 0`, `pin` with `lanes > 1`) in `virtualizer()`, at definition time.

## Spike (decides the design)

Fixed `itemSize`, vertical, in ext only, no moves of existing code:

1. `Virtualizer` with `range`, `padTop`, `padBottom`, `scroller` from scroll position.
2. `slice` for index mode and ref mode.
3. Wire `map(slice(src, v.range), row)` between two user-made spacers: once with `div`s, once as a `<table>` with
   `<tr>` padding rows.

Check:

| Question | Pass |
|---|---|
| Right rows on scroll, no blank frame? | Rows render within the same frame (a microtask is before paint). |
| Can variable-size measuring and `scrollTo` settle? | Needs the DOM after a range change. Try: an `@internal` sync `flush()` on the scheduler; the engine awaiting a microtask in the settle loop; or a sync render step it owns. |
| Rows enter and leave with effects disposed? | A row reading `.get()` updates only itself; scrolling away disposes it (counter). |
| Does a measure hook on the row element work? | `<div>` and `<tr>` rows, multi-element items. |
| Table aligned? | Columns align with the real rows, padding rows scroll correctly. |
| 4-lane grid? | The range snaps to row boundaries; padding elements span all columns; a `lanes` function change on resize keeps the first visible row anchored. |
| Two instances (rows and columns) on one scroller? | Both ranges update from one scroll event and the cells render at their intersection. |

Outcome: pass, go on with the steps. Fail on sync flush with no cheap hook, fall back to a `RowWindow` option on `map`:
`window: virtualize(opts)`, a core `WindowContext` (`count`, `keyAt`, `itemAt`, `rowEls`, `show(start, end)`) and a
`WindowedRowSet` that renders only the shown slice. The engine would call `show` from its sync `#refresh`. That fallback
puts layout back inside the directive and loses the table case, so it is the last resort.

## Spike results (fixed `itemSize`)

Code: ext `virtualize/` has `virtualizer.ts`, `slice.ts`, `virtualizer.spike.test.ts`; `ScrollerBinding` gained an optional
`container`. Nothing existing was moved; the old `virtualize()` and its tests still pass.

| Question | Result |
|---|---|
| Right rows on scroll | Pass. The scroll handler sets `range`; `map` renders a microtask later, before paint. |
| Rows keep DOM; leaving rows stop | Pass. A row reading `.get()` updates alone; after it leaves the range its effect is gone (no re-run). Only entering rows are built. |
| `<table>` with `<tr>` padding | Pass. `padTop`/`padBottom` drive real `<tr style=height>` rows. |
| Lanes | Pass. `start` snaps to a multiple of `lanes`. |
| `count` as a signal; plain-array (index) mode | Pass. |
| Attach point | Pass. `${ref(v.list)}` on the container is enough; the scroller is found from it. |
| `measure(index, size)` moves the layout | Pass at model level only. |
| Measuring from a row element (variable mode) | Pass. `${measure(v, () => s.indexOf(row))}` on the item's element; a `ResizeObserver` reports its size, the index is read lazily because positions move. `slice()` exposes `indexOf(row)` for ref mode. |
| Rows above the viewport change size | Pass. The first visible row keeps its place (scroll position follows the layout shift). |
| `scrollTo` an unmeasured row | Pass, without a sync flush. It is async: aim, wait two frames for rows to render and report, re-aim, up to 6 passes, and a newer `scrollTo` cancels an older one. Fixed mode still lands at once. |

Verdict: the design holds, including variable sizes. No sync flush is needed: rendering lags a microtask and measuring
arrives a frame later, and the engine's loop just waits for it. Cost: `scrollTo` is a `Promise` in variable mode, and
the settle takes a few frames where the old directive did it in one synchronous call.

Real browser (demo `/virtualize`, Chromium): 10,000 variable-height rows render 11 to 14 nodes; real heights (32 to 80px)
are picked up; `scrollTo(5000, center)` lands within 1px of centre; editing row 5000 updates just that row; a 20,000-row
`<table>` with a sticky header renders about 16 rows with padding that sums to the full height; sticky section headers
stay pinned. Table padding is `<tr><td colspan=N style="height:...;padding:0;border:0">` (an empty `<tr>` was not tried).

## Outcome

| # | Step | Result |
|---|---|---|
| 1 | Move to `directives/structure/virtualize/` | Done. |
| 2 | Scheduler sync `flush()` | Not needed. |
| 3 | `slice` | Done, in ext next to the virtualizer, not core: it needs nothing from core beyond `rows`. `slice(source, range, pinned?)` has `indexOf`. |
| 4 | Split the engine | Done. `Virtualizer` creates no DOM; `Spacers`, `StickyHeaders`, `measure.ts`, `KeyedRows` use removed. `axis.ts` and `scroller-binding.ts` moved up out of `renderer/`. |
| 5 | Pin | Done: `isHeader(item, index)` on the virtualizer returns `true` or a level for nested sections; `pinned` is a signal of indices, outermost first; `slice` puts them first, `padTop` accounts for each. Sticky styling is the user's CSS. |
| 6 | Helpers | Done: `virtualize(v, row)`; spacers are per-virtualizer and memoized. Tables are composed by hand (README). |
| 7 | Tests | Done: `layout.test.ts`, `virtualizer.test.ts`, `virtualizer.variable.test.ts`, `virtualize.test.ts`. |
| 8 | Sizes keyed by row | Done for a row source: sizes are kept per row object. Edits the source reports (`CHANGES`, one lane) are replayed in `structure.ts`: heights spliced, headers shifted, scroll anchored. Other changes rebuild the model, `O(n)`. A signal of an array keeps sizes by position. |
| 9 | Remove `virtualize()` | Done: `main.ts`, `controller.ts`, `options.ts`, `renderer/` deleted; demos (`vertical`, `headers`, `grid`, `horizontal`, integration directory), README and `design.md` ported or rewritten. |

Also done: horizontal direction (tested), `lanes` function, auto-estimate (mean of measured rows), `scrollTo` queued
before attach, a headless list and table demo.

## Changes against the old directive

- `scrollToIndex` is now `scrollTo`, async in variable mode; `behavior: 'smooth'` is not supported.
- A plain array is no longer accepted: use `store(items, { key })` as a field. Rows of a store are signal trees, so read fields with `.peek()` where a non-reactive value is wanted (`isHeader`).
- The measure ref is explicit in variable mode (`measure(v, index)`); the old directive found row elements itself.
- A virtualizer is created once, as a field; calling `virtualizer()` inside `template()` would make a new one every render.

## Risks left

- Rebuilding sizes is `O(n)` when an edit cannot be replayed: a move, a reset, more than one lane, or a derived array.
- A multi-element item needs the ref on the element that sizes it.
- An edit above the viewport anchors the scroll position only when replayed (row source, one lane); a signal of an array or a multi-lane grid does not.
- Core size: nothing was added to core; run `npm run size` to refresh the size map after this change.

## Open

- Masonry (independent lane sizes) is not planned.
- Index in ref mode (dropped, see `plan.md`); `scrollTo` takes positions, so not needed.
- The earlier worry about a stale `directives/map-by-key/` folder in ext was unfounded: it does not exist.