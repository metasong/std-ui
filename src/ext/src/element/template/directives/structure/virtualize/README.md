# `virtualizer` — windowed lists, grids and tables

Renders only the rows near the viewport of a large list. `virtualizer()` is headless: it works out which items are
visible and how much room the others take, and renders nothing. `map` renders the rows. `virtualize()` wires the usual
list for you. Internals: [`design.md`](./design.md).

```ts
import { t } from '@std-ui/core';
import { store, virtualize, virtualizer } from '@std-ui/ext';

// Created once, as fields. A keyed store array gives each row an identity, so a row keeps its DOM while it stays in range.
readonly photos = store(initial, { key: (p: Photo) => p.id });
readonly v = virtualizer(this.photos, { itemSize: 120, lanes: 4 });

t`
	<div class="scroller" style="height: 400px; overflow-y: auto">
		<div class="grid" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px">
			${virtualize(this.v, (p) => t`<img src=${p.url} style="height: 120px" />`)}
		</div>
	</div>
`;

this.v.scrollTo(5000, { align: 'center' });
```

## The idea

Only the rows near the viewport exist in the DOM. Two spacers stand in for all the others, so the scroll bar still
has the length of the whole list. Example: 10,000 rows of 32px, `extraRows: 2`, a 160px viewport scrolled to row 100.

```text
 index        what is in the DOM                          px
 ─────────────────────────────────────────────────────────────────
 0 … 97       ┌─────────────────────────────────┐
              │ top spacer     height = padTop  │         3 136   (98 rows × 32)
              └─────────────────────────────────┘
 98, 99       │ row 98          ┐ extra                     64
              │ row 99          ┘ (rendered, hidden)
 ┌──────────  ├─────────────────────────────────┤ ◄── viewport top (scrollTop)
 │ 100 … 104  │ rows 100 … 104    visible                  160
 └──────────  ├─────────────────────────────────┤ ◄── viewport bottom
 105, 106     │ row 105         ┐ extra                     64
              │ row 106         ┘
              ┌─────────────────────────────────┐
 107 … 9999   │ bottom spacer  height = padBottom│     316 576   (9 893 rows × 32)
              └─────────────────────────────────┘
                                                  totalSize = 320 000

 range = { start: 98, end: 107 }      end is exclusive; `slice` = the items of the range
```

`virtualizer()` computes the numbers on the right and nothing else. They are signals, so you decide how to show them.

```mermaid
flowchart LR
	S[source<br/>store / signal of array] -->|structure and edits| V
	SC[scroll position<br/>viewport size] --> V
	M[row sizes<br/>measure] --> V
	V((virtualizer))
	V --> R[range]
	V --> P[padTop / padBottom<br/>totalSize]
	V --> SL[slice<br/>pinned header]
	R --> SL
	SL -->|map| ROWS[rows in the DOM]
	P --> SP[spacers]
```

- **Inputs:** the list, the scroll position, and, in variable mode, the measured size of each row.
- **Outputs:** `range`, the paddings, `totalSize`, `lanes`, `pinned`, and `slice`.
- **Yours:** the markup. `virtualize()` is one ready-made wiring of the spacers and `map`; a table or a canvas is another.
- **Fixed mode** has no feedback from the DOM. **Variable mode** closes the loop: a row renders, reports its size, the offsets and paddings are recomputed, and the scroll position is adjusted if rows above the viewport changed.

### Lanes

With `lanes: 4` a row holds up to 4 items side by side. Windowing works on rows, so `range` always starts on a row
boundary and a row is never cut. Example: 1,000 items of 120px, a CSS `gap` of 8px, `lanes: 4` (250 rows), the viewport showing rows
10 to 12, `extraRows: 1`.

```text
 row   items         px
 ───────────────────────────────────────────────────────────────
 0…8   ┌───────────────────────────────────────────┐
       │ top spacer, spans all 4 columns           │   1 144   (9 rows × 128 − 8)
       └───────────────────────────────────────────┘
 9     │ 36 │ 37 │ 38 │ 39 │  extra                     120
 ───── ├────┼────┼────┼────┤ ◄── viewport top
 10    │ 40 │ 41 │ 42 │ 43 │                            120
 11    │ 44 │ 45 │ 46 │ 47 │  visible                   120
 12    │ 48 │ 49 │ 50 │ 51 │                            120
 ───── ├────┼────┼────┼────┤ ◄── viewport bottom
 13    │ 52 │ 53 │ 54 │ 55 │  extra                     120
       ┌───────────────────────────────────────────┐
 14…249│ bottom spacer, spans all 4 columns        │  30 200   (236 rows × 128 − 8)
       └───────────────────────────────────────────┘
                                          totalSize = 31 992

 range = { start: 36, end: 56 }     lanes = 4     start is a multiple of lanes
```

- Sizes, offsets and `padTop` / `padBottom` are per row; a row is as large as its largest item. The `gap` sits between rows, and the grid's own `gap` handles the space between columns.
- `lanes` can be a function of the list's cross size, `(width) => Math.floor(width / 140)`. It is re-evaluated when the list is resized, and the first visible row stays in place.
- `scrollTo(i)` aims at the row that holds item `i`.
- The spacers must span every column (`virtualize()` does this for you); in a hand-made grid use `grid-column: 1 / -1`.
- `lanes` and `isHeader` do not combine: pinned headers need one item per row. In a grid with sections, make the source a list of row objects and use `lanes: 1`.

### Spacers

A spacer is an empty element whose only job is to take room: the top one stands for the rows above `range`, the bottom
one for the rows below. Without them the rows in the DOM would sit at the top of the scroller and the scroll bar would be
the length of a few rows.

```text
 scroller (overflow: auto)
 └─ list container          ◄── ref(v.list): rows are laid out here
    ├─ top spacer           height = padTop       (display: none when 0)
    ├─ row … row            map(v.slice, …)       (only the range)
    └─ bottom spacer        height = padBottom    (display: none when 0)
```

What `virtualize()` renders for you, per spacer:

| Style | Why |
|---|---|
| `height` (`width` when horizontal) = `padTop` / `padBottom` | Takes the room of the missing rows. |
| `display: none` when the size is 0 | An empty spacer would still add a `gap` in a grid or flex container. |
| `grid-column: 1 / -1` (`grid-row: 1 / -1` when horizontal) | Spans every column, so it is never one grid cell. |
| `flex: none; margin: 0; padding: 0; border: 0` | Container CSS cannot shrink or pad it. |
| `visibility: hidden; pointer-events: none`, `aria-hidden="true"` | Not seen, not clicked, not announced. |

In your own markup, a spacer is whatever suits the container:

| Container | Spacer |
|---|---|
| `div` grid or flex | ``<div style=${computed(() => `height:${v.padTop.get()}px`)}></div>`` |
| `ul` / `ol` | The `div` spacers of `virtualize` work as they are: they are `aria-hidden` and styled by the virtualizer. By hand, use `<li aria-hidden="true">`. |
| `table` | `<tr aria-hidden="true"><td colspan="N" style="height:…; padding:0; border:0"></td></tr>` |
| Rows positioned absolutely | No spacers: size the container to `totalSize` and place each row at `offsetOf(i)` |

The spacers must be direct children of the list container, because the container's `gap` and layout apply to them. The
virtualizer reads that CSS `gap` (`row-gap` when vertical, `column-gap` when horizontal, in px) when it attaches and on
resize, so there is no gap option. `padTop` and `padBottom` already leave out the one gap between a spacer and its
neighbouring row. A percentage gap is not supported.

## Full example: a feed

Variable sizes, pinned day headers, live edits and `scrollTo`, in one element.

```ts
import { computed, css, ref, t, tag, UIElement } from '@std-ui/core';
import { measure, store, virtualize, virtualizer } from '@std-ui/ext';

interface Entry { id: number; header: boolean; text: string }

@tag('post-feed')
export class PostFeed extends UIElement {
	static override styles = css`
		.scroller { height: 480px; overflow-y: auto }
		.list { display: grid; gap: 8px }
		.day { position: sticky; top: 0; background: white; margin: 0 }
		.post { padding: 8px; border: 1px solid #ddd }
	`;

	#nextId = 10_000;

	// Created once, as fields: they own the range, the measured sizes and the scroll binding.
	readonly entries = store(loadEntries(), { key: (e: Entry) => e.id });
	readonly v = virtualizer(this.entries, {
		extraRows: 4, // no itemSize: variable mode, rows report their own size
		isHeader: (e) => e.header.peek(), // rows are signal trees: read fields with peek()
	});

	protected override template() {
		// Runs once per element, so `v` is the same virtualizer for every render.
		const v = this.v;
		const shown = computed(() => `rows ${v.range.get().start}–${v.range.get().end}, ${Math.round(v.totalSize.get())}px`);

		return () => t`
			<div class="toolbar">
				<button @click=${() => this.entries.push({ id: this.#nextId++, header: false, text: 'New post at the end' })}>Add last</button>
				<button @click=${() => this.entries.unshift({ id: this.#nextId++, header: false, text: 'New post at the top' })}>Add first</button>
				<button @click=${() => v.scrollTo(1200, { align: 'center' })}>Jump to 1200</button>
				<button @click=${() => v.scrollTo(0)}>Top</button>
				<span>${shown}</span>
			</div>
			<div class="scroller">
				<div class="list">
					${virtualize(v, (e, getIndex) =>
						e.header.peek()
							? t`<h3 class="day">${e.text}</h3>`
							: t`
								<article class="post">
									${e.text}
									<button @click=${() => this.entries.remove(getIndex())}>Delete</button>
								</article>
							`,
					)}
				</div>
			</div>
		`;
	}
}
```

What each part does:

- No `itemSize`: `virtualize` measures each row element itself, so a row that moves reports for its new position. Each row must render exactly one root element; anything else throws in development.
- `push` and `unshift` are replayed from the store's change log: only the new rows are measured, and `unshift` above the viewport keeps the content in view (the scroll position is anchored, except at the very top).
- `remove(index())` drops one row with its size; the rows after it keep their sizes.
- `isHeader` keeps the current `.day` title in `slice` after it has left `range`; `position: sticky` pins it.
- `range`, `totalSize` and the other signals are plain reads, so a readout needs no extra wiring.
- `scrollTo` in variable mode settles over a few frames as rows near the target are measured.

## Full example: a table, without `virtualize` helper function

`virtualize()` is optional. This one builds the markup by hand: a real `<table>` with a sticky head, your own spacer
rows, and `map` for the rows.

```ts
import { computed, css, map, ref, state, t, tag, UIElement } from '@std-ui/core';
import { store, virtualizer } from '@std-ui/ext';

interface Player { id: number; name: string; score: number }

@tag('score-table')
export class ScoreTable extends UIElement {
	static override styles = css`
		.scroller { height: 400px; overflow: auto }
		table { border-collapse: collapse; width: 100% }
		thead th { position: sticky; top: 0; background: white; text-align: left }
		tbody tr { height: 32px }
		td { padding: 0 8px; box-sizing: border-box }
		.gap td { padding: 0; border: 0 }
		.picked { background: #eef }
	`;

	// ids are 0..n-1, so a player's id is also its index in the list.
	readonly players = store(loadPlayers(), { key: (p: Player) => p.id });
	readonly picked = state<number | undefined>(undefined);
	// Fixed mode: CSS makes every <tr> 32px, so nothing is measured. `extraRows` hides the render lag while scrolling fast.
	readonly v = virtualizer(this.players, { itemSize: 32, extraRows: 6 });

	protected override template() {
		const v = this.v;
		const gap = (px: () => number) => t`
			<tr class="gap" aria-hidden="true"><td colspan="3" style=${computed(() => `height:${px()}px`)}></td></tr>
		`;

		return () => t`
			<div class="toolbar">
				<button @click=${() => v.scrollTo(0)}>Top</button>
				<button @click=${() => v.scrollTo(25_000, { align: 'center' })}>Player 25 000</button>
				<button @click=${() => v.scrollTo(this.picked.get() ?? 0, { align: 'nearest' })}>Show picked</button>
				<button @click=${() => this.players[25_000]?.score.set(999)}>Edit player 25 000</button>
			</div>
			<div class="scroller">
				<table>
					<thead><tr><th>#</th><th>Name</th><th>Score</th></tr></thead>
					<tbody ${ref(v.list)}>
						${gap(() => v.padTop.get())}
						${map(
							v.slice,
							(p) => t`
								<tr
									class=${computed(() => (this.picked.get() === p.id.peek() ? 'picked' : ''))}
									@click=${() => this.picked.set(p.id.peek())}
								>
									<td>${p.id}</td><td>${p.name}</td><td>${p.score}</td>
								</tr>
							`,
						)}
						${gap(() => v.padBottom.get())}
					</tbody>
				</table>
			</div>
		`;
	}
}
```

What differs from `virtualize()`:

- `ref(v.list)` goes on the element the rows are laid out in (`tbody`); the scroller is found from it.
- The spacers are yours: `padTop` and `padBottom` are signals, so any element works. A table needs `<tr>` rows with a `colspan` cell.
- `v.slice` is a plain row source, so `map` gives each row its own DOM and effects. Editing `score` updates one cell and nothing else.
- Variable sizes: add `${measure(v, () => v.indexOf(p))}` to the row's element. `indexOf` takes the row object, because `map` gives the row function no index.
- Pinned headers (`isHeader`) work the same way: `v.slice` puts the pinned header first, so your own markup renders it.

## Pieces

| Piece | Role |
|---|---|
| `virtualizer(source, options)` or `virtualizer({ count, ... })` | The engine: signals `range`, `padTop`, `padBottom`, `totalSize`, `lanes`, `pinned`; `scrollTo`, `offsetOf`, `indexOf`; `slice` when you give a source. |
| `virtualize(v, row)` | Two spacers plus `map(v.slice, row)`, directly inside the scrolling layout container. |
| `measure(v, getIndex)` | Directive for a hand-built list: reports the element's size. `virtualize` does this itself. |
| `slice(source, range, pinned?)` | The standalone slice, for a source you did not give the virtualizer. |
| `map` (core) | Row identity, row effects, DOM rows. |

`row` gets the item and `getIndex()`, its index in the whole list.

## Options

| Option | Default | Notes |
|---|---|---|
| `source` | — | What is listed: a row source (`store(array, { key })`, `.filter()`, `.toSorted()`) keyed by row object, or a signal of an array keyed by position. Needed for `slice`, `isHeader`, and for sizes to follow their rows through edits. |
| `count` | — | A number or signal, for a list that is not a `source` (you render the rows yourself). One of `source` / `count` is required. |
| `itemSize` | — | **Fixed mode.** Px size of one row; items must really be this size. Exact, no measuring. Leave it out for variable sizes: unmeasured rows then count as the mean of the measured ones (48px before any). |
| `lanes` | `1` | Items per row across the scroll direction. A number, or `(crossSize) => number` (the list's width when vertical), re-evaluated on resize. |
| `extraRows` | `3` | Extra rows beyond each viewport edge. |
| `direction` | `'vertical'` | `'horizontal'` scrolls along x. |
| `scroller` | nearest scrollable ancestor, else page | Element or `window`. |
| `isHeader(item, index)` | — | Section headers: `true`, or a level (1 is outermost) for nested sections; see below. Needs a `source` and one lane. |

Vocabulary: **size** is an item's extent along the scroll direction, a **lane** is a slot across it, a **row** is one step
along it (up to `lanes` items).

## Layout contract (`virtualize`)

- The spacers sit directly in the scrolling layout container: `display: grid` or flex, with the `gap` you want, which the virtualizer reads; for
  `lanes > 1` the grid needs that many tracks. Spacers span all tracks.
- Horizontal: the scroller has `overflow-x: auto`; the container is `display: flex` or a grid with `grid-auto-flow: column`.
- The spacers are `div`s, so `virtualize` suits block, flex and grid containers. In a `<ul>` or `<ol>` they are
  `<li>`s, so the list stays valid HTML; for an `<ol>` give each row `<li>` a `value` (the item's index + 1), because
  the browser numbers by DOM position.
- In a `<tbody>` (vertical only) the spacers are `<tr><td colspan>` rows instead, with the column count taken from the
  widest row already in the table outside the list: normally the `<thead>` row, but a `<tfoot>` row or a static row in
  the same `<tbody>` also counts, so no header is required. Without any such row the `<col>`s of a `<colgroup>` are counted. When
  the table has neither, development builds throw; use the headless virtualizer with your own spacer rows for that, or for a `<table>` without a
  `<tbody>`.
- Fixed mode: every item is exactly `itemSize`. Variable mode: any size; a row is as large as its largest item.
- `virtualize` is a directive: when the host re-renders it keeps its rows and ignores the new `row` closure. Read
  signals inside `row`; a value read in the render function around it is frozen at the first render. A different
  virtualizer rebuilds the list.

## Variable sizes

Leave out `itemSize`. `virtualize` measures the row elements as they render and whenever they resize; each row must
render exactly one root element, or development builds throw. For a hand-built list, put `measure(v, getIndex)` on the
element that sizes each item instead.

```ts
${virtualize(this.v, (r) => t`<div>${r.text}</div>`)}
```

The scroll bar length starts as an estimate and refines. Rows not yet measured count as the mean of the measured ones,
so the total, and the position a far `scrollTo` first aims at, stay estimates until the list has been scrolled through;
the rows in view are always exact. There is no option to set the estimate, because the mean converges after a few
screens. When rows above the viewport change size, the scroll position is
adjusted so the content in view does not jump. In a row source, a measured size follows its row through inserts, removals
and moves; with a signal of an array, sizes stay with positions.

While the user holds the scroll bar thumb, the scroll size is kept constant and new measurements wait for the release.
Chrome skips a thumb-drag move whenever the scroll size grows, so the thumb would otherwise fall behind the pointer.

## `scrollTo(index, { align })`

`align`: `'start'` (default), `'center'`, `'end'`, `'nearest'`. Returns a promise. Fixed mode lands at once. Variable
mode re-aims as rows around the target are measured and settles after a few frames; a newer call cancels it. A call made
before the list is attached runs when it attaches. With `lanes > 1` the target is the item's row.

## Section headers

`isHeader` keeps the headers in force at the top of the viewport in `slice`, even after they have left `range`.
`v.pinned` lists their indices, outermost first. Pinning is CSS: give header elements `position: sticky; top: 0` and an
opaque background. Rows of a store array are signal trees: read their fields with `.peek()` in `isHeader`. It is asked
again only for inserted items when edits are replayed, so it must depend on the item, not on its index.

One level: return `true`.

```ts
virtualizer(this.entries, { isHeader: (e) => e.kind.peek() === 'day' });
```

Nested sections: return the level, 1 being the outermost. `v.pinned` then holds one header per level, and a new section
drops the subsections of the previous one.

```ts
const level = { year: 1, month: 2, day: 3 } as const;

readonly v = virtualizer(this.entries, {
	isHeader: (e) => level[e.kind.peek() as keyof typeof level] ?? 0, // 0 or false: not a header
});
```

```text
 first visible item is under 2024 › March › 14

 v.pinned = [ index of "2024", index of "March" ]      the day header is still in `range`, so not repeated
 slice    = [ "2024", "March", …items from range.start… ]
```

Stacked sticky headers need their own `top`, since each sits below the one before it. A fixed size per level is the
simplest: `.year { top: 0 } .month { top: 40px } .day { top: 72px }`. For variable sizes, set a custom property from the
measured size, or measure the headers and offset by them.

Each pinned header takes layout room, so `padTop` shrinks by the size and gap of every one.
## Compose it yourself

`padTop`, `padBottom`, `totalSize`, `offsetOf(i)` and `range` are plain numbers and signals, so anything can be built on them.
A real `<table>`:

```ts
t`<div class="scroller"><table><tbody ${ref(v.list)}>
	<tr aria-hidden="true"><td colspan="3" style=${computed(() => `height:${v.padTop.get()}px;padding:0;border:0`)}></td></tr>
	${map(v.slice, (r) => t`<tr><td>${r.id}</td><td>${r.name}</td><td>${r.score}</td></tr>`)}
	<tr aria-hidden="true"><td colspan="3" style=${computed(() => `height:${v.padBottom.get()}px;padding:0;border:0`)}></td></tr>
</tbody></table></div>`;
```

`ref(v.list)` marks the list container (the element the rows are laid out in); the scroller is found from it. Two
virtualizers (rows and columns) on one scroller make a 2D grid.

## Migrating from the old `virtualize()`

| Before | After |
|---|---|
| `virtualize(items, { renderItem, keyFn, controller })` | `virtualize(v, row)` with `v = virtualizer(store(items, { key }))` |
| `controller.scrollToIndex(i, o)` | `v.scrollTo(i, o)` (a promise) |
| `behavior: 'smooth'` | not supported |
| `isHeader` styled by the engine | `isHeader` plus your own `position: sticky` |
| `spacerTag` | none: the spacers are always `div` |
| a plain array, never changing | `store(items, { key })` as a field |
