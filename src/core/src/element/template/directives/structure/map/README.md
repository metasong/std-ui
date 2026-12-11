# `map`

A list that follows its source on its own: when the list changes only the list region is updated, and `template()` and the other `${...}` expressions are not re-run. The source is a **signal**, never a plain array. For a list that never changes, use `items.map(...)` in the template. Design and decisions: [`plan.md`](../plan.md) and [`plan.md`](./plan.md).

```ts
import { map, t } from '@std-ui/core';
import { store } from '@std-ui/ext';

readonly todos = store(initial, { key: (todo: Todo) => todo.id });

t`<ul>${map(this.todos, todo => t`<li>${todo.text}</li>`, { empty: () => t`<li>nothing yet</li>` })}</ul>`;
```

## Two kinds of source

The source decides how rows are identified. The same call, a different row model:

| Source | A row is | The row function gets | The row function runs |
|---|---|---|---|
| a `RowSource`, such as `stateArray` | the row object | that object, a signal tree | once per new row |
| any other `SignalLike` of an array | a position | the item and its index | on every list change, or only for the slots an edit changed if the signal reports its edits |

### `RowSource` (a `stateArray`)

Each row is keyed by its node, so a reorder moves DOM and keeps input values, focus and local state. A row updates through the signals it binds: `${todo.text}` follows `todo.text` without running the row function again.

- To keep nodes across `set()` (a sort, a refetch), give the array a `key`: `store(list, { key })`. Without it, `set()` reuses nodes by position.
- **Reading a signal directly** in the row (`todo.text.get()`, or an outside `theme.get()`) works too: such a row gets its own effect and re-renders alone. A row that only binds signals costs no extra effect.
- The row function runs again for every row when the host template re-runs, since it may capture new values.
- No index is passed: positions move. Read it from the array if you need it.

### A raw list with a `key` (`depth: 0, structure: true`)

A list of plain objects with no signal inside each item. Add `key` and it becomes a `RowSource`, so rows are identified like a `stateArray`'s, with one signal for the whole list.

```ts
interface Tab { id: number; title: string }

readonly tabs = store<Tab[]>([], { depth: 0, structure: true, key: (tab) => tab.id });

t`<nav>${map(this.tabs, tab => t`<button>${tab.title}</button>`)}</nav>`;

this.tabs.push({ id: 1, title: 'Home' });     // one new row
this.tabs.move(0, 1);                         // DOM moved, not rebuilt
this.tabs.set([{ id: 1, title: 'Start' }]);   // same key: row keeps its DOM, re-rendered in place
```

- Items must be objects, and keys must be unique. A write that breaks either throws.
- `set()` matches items by key, so a refetch keeps the DOM (focus, scroll, input values) of every key that stays, inserts new keys, removes gone ones and moves reordered ones. A new object under an existing key re-runs the row function and patches that row.
- Items are bare values, so nothing inside an item is reactive: change a title by `set()` or `splice` with a new object, not by `tab.title = ...`. For a field that updates by itself, use a `stateArray` (`depth: 1`).
- A refetch with more than 64 differences, or a host re-render, is diffed by object instead, so a new object under an existing key is a new row then.
- Without `key` the same list is the positional source below.

### Any other signal of an array

`state(['a', 'b'])`, `computed(() => ...)`. Slot `i` shows item `i`, so removing or reordering rewrites slots in place and does **not** keep per-row DOM state. The row function runs inside the directive's effect, so any signal it reads re-renders the list, not the host. `null` or `undefined` counts as empty.

Replace the array to update it: `list.set([...list.peek(), x])`. Mutating it in place (`push`) does not notify. For a list you mutate, use a `stateArray`.

**A signal that reports its edits.** If the signal has `[CHANGES]` but no `[ROWS]` (a store raw list, `store(list, { depth: 0, structure: true })`), `map` still shows item `i` in slot `i`, but runs the row function only for the slots whose item an edit changed, and patches only those:

| Edit | Rows run |
|---|---|
| `push` | the new slot |
| insert or remove at `i` | slots `i` to the end (their items shifted) |
| replace one item (`splice(i, 1, x)`) | slot `i` only |
| `move` | the slots the move crosses |
| `set()`, or the host template re-ran | every slot |

```ts
readonly tabs = store<TabDef[]>([], { depth: 0, structure: true }); // no key: positional

t`<nav>${map(this.tabs, (tab, i) => t`<button>${i}: ${tab.title}</button>`)}</nav>`;

this.tabs.push({ title: 'new' });      // row function runs for the new slot only
this.tabs.splice(1, 1, { title: 'x' }); // slot 1 only
this.tabs.set(next);                    // every slot
```

For such a source a row that reads a signal re-runs alone when that signal changes. A row that reads none costs nothing after it ran. After an edit that rebuilt most rows (`set()`, an insert near the front), a signal read in a row re-renders the whole list until the next smaller edit. A source that reports nothing runs every row on every change, and a signal read in a row re-renders the whole list.

## Derived lists (`filter`, `toSorted`, `map`)

A `stateArray` can derive other arrays. Each is a read-only array with the same read API (`get(options)`, `length`, `at()`, `[i]`), is chainable, and is a list `map` renders keyed:

```ts
readonly items = store(initial, { key: item => item.id });
readonly visible = this.items.filter(item => this.filter.get() === 'all' || item.done);
readonly byText = this.visible.toSorted((a, b) => a.text.localeCompare(b.text));
readonly labels = this.items.map(item => item.text.toUpperCase());

t`<ul>${map(this.byText, item => t`<li>${item.text}</li>`)}</ul>`;
t`<p>${this.visible.length.get()} shown</p>`;
t`<ul>${map(this.labels, label => t`<li>${label}</li>`)}</ul>`;
```

- **Plain values:** the callbacks get plain values, never nodes. They run in a computed, so a signal they read (`this.filter`) or a change to an item re-evaluates the array.
- **`filter` and `toSorted`** keep the source's nodes, so a row that stays keeps its DOM. They never change the source.
- **`map`** makes one computed leaf per source item, kept as long as the item is, so a mapped row keeps its identity too. It has no index argument, because a position moves.
- Create each once, as a field. One made inside `template()` is a new object on every host render, so `map` rebuilds all its rows each time.

For a source that is not a `stateArray`, wrap a computed of row objects with `rows(computed)` from core.

## Structural edits

A `stateArray` also reports its edits (`push`, `unshift`, `pop`, `shift`, `splice`, `remove`, `move`, `clear`), so `map` patches only the rows an edit touches instead of diffing the whole list. The cost of an edit follows its size, not the list's: pushing onto 10,000 rows adds one row. `move(from, to, count?)` moves a block of rows as one DOM move.

`map` diffs the whole list (keeping each row by its object, so no DOM is lost) when:

- the array was replaced with `set()` or `update()`;
- the source reports nothing: a derived array (`filter`, `toSorted`, `map`) or `rows(computed)`;
- the host template re-ran, which rebuilds every row;
- `map` fell too far behind the array, such as after a long disconnect.

The array logs edits only while a `map` follows it, and drops each edit once every `map` has applied it.

## Options

| Option | Meaning |
|---|---|
| `empty` | rendered instead of the list while it is empty |

There is no `key` and no `cache` option. Identity comes from the source, and keyed DOM is the cache.

## Errors

- A non-signal source throws, naming `map`.
- A row object that appears twice in a `RowSource` throws (development build).
- `map` outside a child position throws, as the other structure directives do.

## The contract

A collection plugs into `map` by implementing `RowSource`: a method under the `ROWS` symbol that returns the current rows. `stateArray` does.

```ts
interface RowSource<R extends object> {
	[ROWS](): readonly R[];
	[CHANGES]?(): RowChangeReader<R>; // optional: report edits instead of being diffed
}
```

- The call is a tracked read of the structure only (add, remove, reorder), never of a row's value.
- Distinct objects, in order. The same object across calls is the same row.
- It may return one array mutated in place, so `map` copies it.

`[CHANGES]` is optional. It returns a reader, one per `map`:

- `read()` is a tracked read of the structure. It returns the ops since the last call, in order, or `null` when they cannot be replayed (then `map` diffs the whole list). An op is `RowOpType.Insert` or `Remove` (`index`, `items`), `Move` (`from`, `to`, `count?`), `Replace` (`index`, `items`, `replaced`: other objects take over the rows, which keep their DOM and re-run the row function), or `Reset`. Every index is into the list as it is after the previous ops; a move's `to` is an index into the list without the moved rows.
- `release()` ends the reader. `map` calls it when it disconnects or is disposed.
- An op's `items` are the row objects, which are the keys.
