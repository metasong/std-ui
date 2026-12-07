# Signal array (`stateArray`)

Observable reactive collections for the signal tree. Each array element is its own node (typically
from `store()`), while a separate internal signal tracks **which nodes exist and in what
order**. That split gives a tracking dial (`get(options)`), plus per-slot access:

| Read | Returns | Re-runs on |
| --- | --- | --- |
| `list.get()` | plain values | whole replacement via `set()` / `update()` only (like a plain `state(array)`) |
| `list.get({ structure: true })` | plain values | + `push` / `pop` / `splice` / reorder (which items exist) |
| `list.get({ depth: 1 })` | plain values | + the value of each leaf item: `list[i].set(v)` replaces the item at `i`. An item that is an object or array is not tracked inside. |
| `list.get({ depth: 'all' })` | plain values | + any item's value change, recursively |
| `list.at(i)` | node | the node at `i` being swapped |
| `list[i]` | node | never (untracked) |

Implementation details: [`design.md`](./design.md).

## Standalone usage

```ts
import { state } from '@std-ui/core';
import { effect } from '../../effect/index.js';
import { stateArray } from './index.js';

const list = stateArray([1, 2, 3], (n) => state(n));

effect(() => console.log(list.get({ depth: 'all' }))); // [1, 2, 3]
list.at(0)!.set(10);                    // only index-0 effects + deep readers
list.push(4);                           // structure / depth / deep / length readers, not list.get()
```

## Via `store()`

Any array on the initial value becomes a `StateArray` automatically:

```ts
import { store } from '../main.js';

const root = store({ tags: ['a', 'b'] });
root.tags.push('c');
root.tags.at(0)!.set('z');
root.get(); // { tags: ['z', 'b', 'c'] }
```

Nested object elements are full `Store` branches:

```ts
const todos = store([{ text: 'buy milk', done: false }]);
todos.at(0)!.done.set(true);
todos.at(0)!(); // { text: 'buy milk', done: true }
```

## In a `UIElement` with `@store()`

[`@store()`](../../../element/decorators/state/README.md) calls `store()` on the field’s initial value. Any array on that tree —
top-level field or property on a plain-object field — is a `StateArray`: `child.get({ depth: 'all' })` for a tracked value snapshot,
`child.push(...)` / `child.at(i)!.set(...)` for structure and per-slot writes.

```ts
import { tag, store, UIElement } from '../../../index.js';
import { t } from '../../../element/template/index.js';

type Todo = { text: string; done: boolean };

@tag('tag-todo-panel')
class TagTodoPanel extends UIElement {
	@store() model = {
		tags: ['work', 'home'],
		todos: [
			{ text: 'buy milk', done: false },
			{ text: 'walk dog', done: true },
		] as Todo[],
	};

	protected override template() {
		return t`
			<ul class="tags">
				${this.model.tags.get({ depth: 'all' }).map((label) => t`<li>${label}</li>`)}
			</ul>
			<button type="button" @click=${() => this.model.tags.push('errands')}>add tag</button>

			<ul class="todos">
				${this.model.todos.get({ depth: 'all' }).map((todo, i) => t`
					<li>
						<input
							type="checkbox"
							.checked=${todo.done}
							@change=${() => this.model.todos.at(i)!.done.set(!this.model.todos.at(i)!.done())}
						/>
						${todo.text}
					</li>
				`)}
			</ul>
		`;
	}
}
```

On a plain-object `@store()` field, each array property is still a `StateArray`: `this.model.tags.push(...)` /
`this.model.todos.at(i)!.done.set(...)`. Toggling `done` updates only that row’s branch; you do not need
`this.model.todos.set(this.model.todos.get({ depth: 'all' }).map(...))` for in-place field edits. Whole-list replace still works:
`this.model.todos.set([...])`.

For lists that reorder or splice in the middle, pair `@store()` with keyed rendering — see
[`map`](../../../../../core/src/element/template/directives/structure/map/README.md).

## API

| Member | Role |
| --- | --- |
| `list.get()` | Plain values; notifies only on whole replacement (`set` / `update`). |
| `list.get(options?)` | Tracked plain values, like [`DepthOptions`](../../../../../core/src/reactive/signal/depth.ts): `{ structure: true }` adds any structural change (replace, push, splice, reorder), `{ depth: 1 }` also leaf items' values, `{ depth: n }` also descends `n - 1` levels into object / array items, `{ depth: 'all' }` every level. One computed is cached per `(depth, structure)`. |
| `list[i]` | Untracked node at non-negative integer `i`. |
| `list.peek()` | Untracked snapshot of values. |
| `list.set(values)` | Replace contents; **reuses** existing item nodes by index, creates/drops at the end. With a `key` option it matches by key instead, see below. |
| `list.update(fn)` | `set(fn(peek()))`, returns new snapshot. |
| `list.filter(pred)` / `list.toSorted(compare)` / `list.map(fn)` | A derived, read-only array with the read API (`get` / `peek` / `length` / `at` / `[i]`) that chains. `filter` and `toSorted` keep the source's nodes; `map` has one computed leaf per source item (no index, since positions move). Callbacks get plain values and run in a computed, so item and signal changes re-evaluate it. `map()` renders any of them keyed. Does not change the array. Create it once, as a field. |
| `list.length` | `Computed` of current length (tracks structural changes only). |
| `list.at(i)` | Item node at `i`; `undefined` if out of range. Only notifies when the node at `i` changes. Negative `i` counts from the end and is tracked separately from the positive index it currently resolves to (`-1` follows the last slot as length changes). |
| `list.check.validators` / `errors.get()` / `errors.all.get()` / `valid.get()` | Validation, see [`../README.md`](../README.md#validation). Validators receive the raw values array; `errors.all.get()` paths use item indices. |
| `list.changes.dirty.get()` / `reset(next?)` | Change tracking against the initial values, see [`../README.md`](../README.md#change-tracking-dirty-and-reset). |
| `push` / `pop` / `shift` / `unshift` / `splice` / `remove` / `move(from, to, count?)` / `clear` | Array-like mutations, in place on the node array; notify structure reads / `length` / `at`, not `list.get()`. |

## Keyed items (`key`)

`stateArray(list, makeItem, { key: item => item.id })` makes `set()` / `update()` match new values to existing nodes by key. A match keeps its node and takes the new value; a new key makes a node; a missing key drops one; the nodes follow the new order. A sort or a refetch therefore keeps each item's node, and [`map()`](../../../../../core/src/element/template/directives/structure/map/README.md) keeps its DOM. Keys must be unique: a duplicate in `set`, `push`, `unshift` or `splice` throws. A key that `splice` removes can be reused in the same call.

### Looking up and editing by key

A list made with a `key` is a `KeyedStateArray`, also a keyed collection. `stateArray(..., { key })` and `store(list, { depth, key })` return that type; without a `key` the members below are a type error (and throw a `TypeError` if reached anyway):

| Member | Role |
| --- | --- |
| `list.byKey(key)` | Tracked node of the item with that key, or `undefined`. Re-runs only when the node under that key changes (the key appears, is removed, or a `set()` drops it), not for other keys, and not for a value change inside the node (read the node for that). One computed is cached per key, like `at(i)`. |
| `list.getByKey(key)` | Tracked value of that item, or `undefined`: `byKey(key)?.get()` in one step. |
| `list.peekByKey(key)` | Untracked value of that item, or `undefined`. |
| `list.hasKey(key)` | Whether an item has this key. Tracked like `byKey`: re-runs only when the key appears or goes. |
| `list.peekHasKey(key)` | Untracked `hasKey`. |
| `list.upsert(value)` | Sets the item with `value`'s key, or appends it. An existing item keeps its node and its position. Returns the node. |
| `list.upsertMany(values)` | `upsert` for several values; the new ones are appended in one edit, so a structure read re-runs once. A repeated key throws and nothing changes. |
| `list.removeKey(key)` / `list.removeKeys(keys)` | Remove by key (one edit for many); unknown keys are ignored. |

```ts
const docs = store<Doc[]>([], { depth: 1, key: (d) => d.id }); // each item is one leaf holding the whole doc
docs.upsertMany(page);                       // new docs are appended, known ones replaced in place
effect(() => show(docs.byKey(5)?.get()));    // re-runs when doc 5 arrives, changes or is removed, not for doc 6
```

An item's key must not change after it is added: remove the item and add a new one. A key lookup uses an index that is rebuilt on the first keyed read after any change to the list (one pass over the items).

The list is also a `RowSource` (member `[ROWS]`), which is how `map()` follows its nodes. It also has `[CHANGES]`, a reader of the structural edits (insert, remove, move) since the reader was made, so `map()` patches only the rows an edit touched. `set()`, or a reader that falls far behind, makes `map()` diff the whole list once. Derived arrays (`filter`, `toSorted`, `map`) have no `[CHANGES]` and are always diffed. Nothing is logged while no `map()` follows the list.

## `set()` vs wholesale leaf replace

`state` used to store arrays as a single leaf `signal`. `StateArray` instead keeps stable
item nodes when you `set` a new array of the same length (or longer/shorter with reuse by index).
Effects that subscribed to `list.at(0)` stay bound to the same node object when index `0` is updated
in place.

Whole-array replacement from a parent branch still works: `tree.set({ tags: ['x', 'y'] })` calls
`tags.set(['x', 'y'])` on the collection.

## What a write at an index notifies

| Write | `get()` | `{ structure: true }` | `{ depth: 1 }` | `at(i)` |
| --- | --- | --- | --- | --- |
| `list[i].set(v)` on a leaf item | no | no | yes | no (same node) |
| `list[i].field.set(v)` on an object item | no | no | no (needs `{ depth: 2 }`) | no |
| `list.set(values)` | yes | yes | yes | no (nodes reused by index) |
| `push` / `splice` / `remove` / `move` / `clear` | no | yes | yes | only the indices whose node changed |

## Limitations

- `DeepPartial` for a parent object does not express per-index patches; use `tags.at(i).set(...)` or
  collection mutators.
- The internal node list uses `equals: () => false` so in-place structural mutation of the `N[]`
  array always notifies structure reads; `list.get()` subscribes to a computed over it whose `Object.is`
  cutoff only passes a new array instance (from `set()`).
- `list.get()` and `get({ structure: true })` return the cached deep value without subscribing to the items, so a
  value read through them can be newer than the last change they notified on. Use `{ depth: 1 }` when item values must be tracked.
- `makeItem` is required when constructing standalone `stateArray`; `state` supplies
  `(item) => store(item)`.
