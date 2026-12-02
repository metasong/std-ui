# `virtualizer` — internal design

A headless windowing engine that feeds [`map`](../../../../../../../core/src/element/template/directives/structure/map/virtualizer-plan.md).
Decisions and history: that plan. Usage: [`README.md`](./README.md).

## Module split

```
virtualize/
  virtualizer.ts          Virtualizer: signals out, source tracking, measuring, scrollTo
  slice.ts                slice(source, range, pinned?): the rows in range, a RowSource for map; indexOf
  model/                  pure, no DOM
    structure.ts             ListStructure: items, sizes kept per row, header stack, replay of source edits
    layout.ts                RowModel + window / scroll-target math
  dom/                    the scroller side
    axis.ts                  vertical-vs-horizontal DOM reads/writes (the only direction switch)
    scroller-binding.ts      scroll listener, ResizeObservers, scroller lookup
  directive/              the template layer, written on the public surface only
    virtualize.directive.ts  the common list: map(v.slice, row) between two spacers
    spacers.ts               Spacers: div / li / tr+td spacers and their styles, per virtualizer
    measure.directive.ts     measure(v, getIndex) and the row measuring of virtualize
@std-ui/core map       row identity, row effects, KeyedRows (DOM rows)
```

`model/layout.ts` and `dom/axis.ts` know nothing of signals or templates. `Virtualizer` creates no elements and sets no styles;
`directive/` is the only place that does, and it is written on the public surface.

## Data flow

```
scroll / resize ─► #refresh ─► range, padTop, padBottom, totalSize, pinned (signals)
source structure ─► effect ─► #structureChanged ─► #refresh
range ─► slice (computed) ─► map: sync keyed rows ─► DOM (a microtask later)
row element resize ─► measure observer ─► #applyMeasured ─► RowModel ─► #refresh
```

`#refresh` is synchronous and only writes signals. The DOM follows in the effect flush, a microtask later, still before
paint. Nothing in the engine needs the DOM to be current except `scrollTo` in variable mode, which waits (below).

## Interaction diagram

Who talks to whom, for each thing that can happen. Participants: the **App** (your template and code), the **source**
(a `store` array), the **Virtualizer** (`#refresh`, `#structureChanged`, `#applyMeasured`, `scrollTo`), **ListStructure**
(`model/structure.ts`: items, kept sizes, headers), **RowModel** (`model/layout.ts`: offsets), the **Scroller** (through
`ScrollerBinding`), **slice** and **map** (core), and the row **DOM**.

```mermaid
sequenceDiagram
	autonumber
	participant App
	participant Src as source (store)
	participant V as Virtualizer
	participant LS as ListStructure
	participant RM as RowModel
	participant Sc as Scroller
	participant SL as slice + map
	participant DOM as row DOM

	rect rgb(235, 245, 255)
	Note over App,DOM: 1. Setup (once, as a field and in the template)
	App->>V: virtualizer(source, options)
	V->>Src: source[CHANGES]() opens a reader, effect tracks source[ROWS]()
	V->>LS: reset(items)
	V->>RM: configure(estimate, gap, rows)
	V->>SL: slice(source, range, pinned) as v.slice
	App->>V: ref(v.list) on the list container
	V->>Sc: ScrollerBinding.attach (find scroller, listen to scroll and resize)
	V->>V: #refresh
	end

	rect rgb(240, 255, 240)
	Note over App,DOM: 2. Scroll or resize
	Sc-->>V: scroll / resize event
	V->>Sc: scrollPos, viewport size, list top
	V->>RM: rowAt(offset), computeWindow(extraRows)
	V->>LS: stackAt(firstRow) pinned headers
	V-->>SL: set range, pinned, padTop, padBottom, totalSize
	SL->>DOM: map adds rows entering the range, removes rows leaving it (a microtask later)
	end

	rect rgb(255, 250, 235)
	Note over App,DOM: 3. The list is edited
	App->>Src: push / unshift / splice / remove
	Src->>Src: ChangeLog.record(op)
	Src-->>V: ROWS signal changed, source effect re-runs
	V->>Src: reader.read() returns the ops (or null)
	V->>Sc: remember the first visible row and its offset
	V->>LS: apply(ops, items, model)
	LS->>RM: insertRows / removeRows (heights spliced)
	LS->>LS: shift headers, drop sizes of removed rows
	V->>V: #refresh
	V->>Sc: add the offset change of the anchor row to the scroll position
	Note over V,LS: no ops (a move, a reset, a derived array, lanes over 1):<br/>reset(items), restoreSizes(model), the O(n) rebuild
	end

	rect rgb(255, 240, 245)
	Note over App,DOM: 4. A row is measured (variable mode)
	DOM-->>V: ResizeObserver (set up by virtualize, or by measure for a hand-built list)
	V->>V: #applyMeasured: the largest size per row, kept per row object
	V->>RM: setHeight(row, size)
	V->>V: #refresh
	V->>Sc: keep the first visible row in place if rows above changed
	end

	rect rgb(245, 240, 255)
	Note over App,DOM: 5. scrollTo (variable mode shown)
	App->>V: scrollTo(index, { align })
	loop up to 6 passes, a newer call cancels
		V->>RM: scrollTarget(index, align)
		V->>Sc: set the scroll position
		V->>V: #refresh
		DOM-->>V: rows render, report sizes (two frames)
	end
	V-->>App: promise settles when the target stops moving
	end
```

Notes on the diagram:

- Solid arrows are calls; dashed arrows are notifications (events, signal writes, observers).
- Every write of the output signals is in `#refresh`, which only reads the scroller and the model, so any of the five
  flows can call it.
- Phase 3 reads the anchor before `apply` because the model changes while the ops are replayed. The anchor row is mapped
  through the ops, so an insert above moves it and a removal of the row itself falls back to no anchoring.
- In fixed mode phase 4 and the measuring loop of phase 5 do not exist: measuring is a no-op and `scrollTo` lands in
  one pass.

## Source tracking

The one tracked read is the source's structure: `source[ROWS]()` for a row source, `.get()` for a signal of an array. The
rest runs untracked, so reading row signals in `isHeader` does not subscribe the effect. A source is a row source when
`ROWS in source`; rows are then keyed by object, otherwise by position.

## Window math (`model/layout.ts`)

`RowModel` maps rows to offsets; `rows = ceil(count / lanes)`, a gap between rows. Each row has an estimated height until
measured. With no measurements offsets are arithmetic; after the first, a lazily rebuilt prefix-sum array is used and
`rowAt(offset)` is a binary search. `computeWindow` takes the first and last row under the viewport, widens by `extraRows`
and clamps; items are `[startRow*lanes, min(count, endRow*lanes))`, so `start` is a multiple of `lanes`.

Padding: `padTop = n * (size + gap) - gap` for `n` hidden rows, since one CSS `gap` separates the spacer from its neighbour.

## Variable sizes

- `itemSize` set: fixed, nothing measured. Otherwise unmeasured rows use the running mean of measured rows (48px before
  any). There is no estimate option: the mean converges quickly, and a guess would only matter for the first screen.
- `virtualize` observes the row elements between its spacers itself (a `MutationObserver` keeps the set current; the child at position k is `absoluteIndex(k)`), and throws in development when their count differs from the slice. For a hand-built list the `measure(v, getIndex)` directive observes its element, through `observe`, with one shared `ResizeObserver`; the directive instance owns the observation, so a host re-render only swaps `getIndex`. `getIndex` is a function because positions move.
  Sizes arrive per element; `#applyMeasured` takes the largest per row.
- **Scroll anchoring:** before applying sizes, the first visible row and its offset are recorded; if the offset moved,
  the scroll position is adjusted by the difference.
- **Sizes follow rows:** in a row source, each measured size is also kept per row object. When the source reports its
  edits (`CHANGES`) and there is one lane, `model/structure.ts` replays them: the model's heights are spliced, headers shifted,
  and the first visible row stays in place when rows change above it (not at the very top). Otherwise (a move, a reset,
  more lanes, a derived array) the model is rebuilt from the kept sizes, `O(n)`, so an insert above does not put a size
  on the wrong row. Unknown rows fall back to the estimate. With a signal of an array, sizes stay with positions.
- **`scrollTo`:** set the scroll position from the model, refresh, wait two frames (rows render, then report sizes), recompute
  the target, repeat until it stops moving, at most six passes. A newer call cancels an older one. Fixed mode needs one pass.

## Section headers

`isHeader` runs over the source when the structure changes without a replayable edit (replayed edits ask it only for
inserted items, so it must depend on the item, not its index). It returns `true` or a level (1 is outermost); `model/structure.ts`
keeps the header indices and their levels, ascending, and a parent link per header (the closest earlier header of a
lower level), built on demand.

At refresh, `stackAt(firstRow)` finds the closest header at or before the first visible row by binary search, then
follows the parent links: the closest header, then its parent, and so on. That is the stack, outermost first, and its
members before `range.start` become `pinned`. `slice` puts them first, and `padTop` shrinks by the size and one gap of
each, since they take layout room themselves. A header inside the range is not repeated. Because a parent always has a
lower index, the pinned ones are always a prefix of the stack.

## Direction

`Axis` is the only switch: `scrollLeft` / `scrollTop`, `clientWidth` / `clientHeight`, `rect.left` / `rect.top`, size property.
Everything else speaks in main-axis terms. Spacer styling in `directive/spacers.ts` picks `grid-row: 1 / -1` or
`grid-column: 1 / -1` once per virtualizer.

## Measuring

- Scroller: `options.scroller`, else the nearest ancestor scrollable on either axis (crossing shadow roots), else `window`.
- **List top** is the list container's leading edge in scroller content coordinates, re-measured on every refresh.
- Without a viewport (detached, size 0) the first 20 items are in `range`.

## Lifecycle

`ref(v.list)` attaches and detaches the scroll and resize listeners with the element. `dispose()` also stops the source
effect and the row observer; call it when the source outlives the element.

## Non-goals

Right-to-left horizontal lists, smooth `scrollTo`, masonry (independent lane sizes), scroll anchoring for edits above the
viewport in a signal-of-array source or with more than one lane, pinned headers with more than one lane.

## Comparison with other libraries

Checked against each library's own docs on 2026-12-02; they change, so re-check before relying on a row.

| | std-ui | TanStack Virtual | react-window 2 | react-virtuoso | Angular CDK | `@lit-labs/virtualizer` |
|---|---|---|---|---|---|---|
| Shape | Headless `virtualizer` (signals) plus an optional `virtualize()` directive | Headless; you render the items and position them | `List` / `Grid` components | `Virtuoso`, `GroupedVirtuoso`, `TableVirtuoso`, `VirtuosoGrid` | `cdk-virtual-scroll-viewport` and `*cdkVirtualFor` | A virtualizer element and a `virtualize` directive |
| Spacers / positioning | Two spacers (`div`, `li` or `tr`), items in normal flow | Absolute positioning or padding, by you | Absolute positioning by the library | By the library | By the library | By the library |
| Fixed size | `itemSize` | `estimateSize` returning the real size | A number or a function | `fixedItemHeight` (optional speed-up) | `itemSize` (the default strategy) | Not needed |
| Variable size | Measured; unmeasured rows use the mean of measured rows | Measured with `measureElement`; `estimateSize` is required | `useDynamicRowHeight` (measured, `defaultRowHeight` for unmeasured; documented as less efficient) | Measured automatically; optional `defaultItemHeight` and `heightEstimates` | `autosize`, in `cdk-experimental` and documented as not production ready | Measured with an estimate |
| Size estimate option | None | Required | Yes (`defaultRowHeight`) | Optional | n/a | None documented |
| Scroll anchoring on size change | Built in, plus a held scroll size while the scroll bar thumb is dragged | Built in, with a default heuristic and an override | Not documented | Built in | Not documented | Built in |
| Pinned headers | `isHeader`, one or more nested levels, with CSS `sticky` | Manual (`rangeExtractor` keeps indices rendered) | One sticky element through `children` | Groups with sticky headers (one level) | Not provided | No first-class support; an open issue |
| Grid / lanes | `lanes` (rows of items) and horizontal | `lanes` and horizontal | `Grid`, whose cell sizes must be known ahead | `VirtuosoGrid` for same-sized items | Not provided | `grid` layout |
| HTML table | `<tbody>` spacers inferred; headless otherwise | Manual spacer rows | Not provided | `TableVirtuoso`, `GroupedTableVirtuoso` | Manual | Manual |
| Row identity | Keyed `map`: DOM state follows the item | `getItemKey` | `rowKey` | By data | `trackBy` | Keyed `virtualize` directive |

### Differences we chose

- **No estimate option.** Rows in view are always exact; only the total height and where a far `scrollTo` first aims
  are estimates, from the mean of the rows measured so far. An option would help only before a few screens have been
  measured, and a wrong value makes the scroll bar worse until the mean takes over, so it was left out. Revisit if a
  real list shows a visible jump the mean cannot fix.
- **Tables: vertical only, column count from a row or `<colgroup>`.** Horizontal tables are rare, and a full table
  component (as in Virtuoso) is a larger surface than the spacer rows need. Anything else uses the headless virtualizer.
- **No DOM recycling.** Rows are created and removed as the window moves, as in the libraries above; recycling would
  break the keyed row identity that keeps DOM state with its item.

### Where we are weaker

- **Maturity:** other libraries are used in many more browsers and with more assistive technology. This one is checked
  mainly in Chrome and Edge, and its scroll bar thumb handling follows a Chromium rule.