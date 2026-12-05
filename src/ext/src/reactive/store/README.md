# Signal tree (`state`)

`main.ts` builds a reactive tree out of a value: plain objects become a
[`StateObject`](./object/README.md), arrays a [`StateArray`](./array/README.md), and everything
else a leaf `state()`, recursively. Members are reachable as properties, so you navigate and
write the tree like the original object.

For implementation, see [`design.md`](./design.md).

```ts
import { store, effect } from '../index.js';

const a = store({ b: { c: { d: 1 } } });

effect(() => {
	console.log(a.get({ depth: 'all' })); // { b: { c: { d: 1 } } }
});

a.b.c.d.set(2); // d notifies -> c, b, a dirty for a deep read -> effect re-runs
```

## Reads on every container

Objects and arrays share one tracking dial, `get(options)`. Every read returns the same plain value; only what it
re-runs on differs. `options` is [`DepthOptions`](../../../../core/src/reactive/signal/depth.ts):

| Option | Meaning |
| --- | --- |
| `depth` | How many levels below the node are looked at (the node is level 0). `0` by default, `'all'` for every level. |
| `structure` | Also track which members exist (keys / items) at the last level looked at. Default `false`. Has no effect with `'all'`. |

| Read | Re-runs on |
| --- | --- |
| `x.get()` | replacement only (like a plain `state(value)`) |
| `x.get({ structure: true })` | + structural change (key add/delete, push/splice/reorder): the structure-only read |
| `x.get({ depth: 1 })` | + the value of each **leaf** member (setting a leaf replaces that item). An object / array member is not tracked inside. |
| `x.get({ depth: 1, structure: true })` | + which members each object / array member has, but not their values |
| `x.get({ depth: n })` | + the same, `n - 1` levels into object / array members |
| `x.get({ depth: n, structure: true })` | + which members the containers `n` levels down have |
| `x.get({ depth: 'all' })` | + any value change below, recursively |
| `x.peek()` | never (deep untracked snapshot) |

`get()` is `get({ depth: 0 })`. Options that are not a `DepthOptions` throw a `TypeError`, so a stray
`items.map(node.get)` (which passes an index) fails loudly instead of tracking the wrong thing.

### The rule

Count levels from the node you read (level 0). With `{ depth: d, structure: s }`, a node at level `k` is:

| Node | Tracked when |
| --- | --- |
| **Leaf** | its value, when `k <= d` |
| **Container** | its membership (which keys / items exist), when `k < d`, or `k == d && s` |
| **Container at the last level** | opaque otherwise: that it exists is part of its parent's membership; nothing inside it is tracked |
| Anything below | not looked at |

So a container is always opened for the levels strictly above `depth`, and `structure` asks for the last level too. That is
why `get({ structure: true })` (depth `0`, structure) tracks the root's membership but no child, and why `get({ depth: 1 })`
tracks the root's membership and its leaf values while an object member stays opaque. A long list of object rows read
with `{ depth: 1 }` does not subscribe to every row.

`get()` is none of these. It tracks only replacement of `x` itself, so a key deleted or an item pushed does not re-run it.

### Example

Tree used below: `{ a: 1, b: { c: 2, d: { e: 3 } }, list: [10] }`. Every node, by the smallest read that tracks it
(each read includes the one before):

| Node | Tracks | `{ structure: true }` | `{ depth: 1 }` | `{ depth: 1, structure: true }` | `{ depth: 2 }` | `{ depth: 2, structure: true }` | `{ depth: 3 }` |
| --- | --- | :-: | :-: | :-: | :-: | :-: | :-: |
| `root` | membership | yes | yes | yes | yes | yes | yes |
| `a` (leaf, level 1) | value | | yes | yes | yes | yes | yes |
| `b` (object, level 1) | membership | | | yes | yes | yes | yes |
| `list` (array, level 1) | membership | | | yes | yes | yes | yes |
| `c` (leaf, level 2) | value | | | | yes | yes | yes |
| `list[0]` (leaf, level 2) | value | | | | yes | yes | yes |
| `d` (object, level 2) | membership | | | | | yes | yes |
| `e` (leaf, level 3) | value | | | | | | yes |

`{ depth: 'all' }` is every row. For example `root.get({ depth: 1 })` re-runs on `a.set(2)` and `root.set({ x: 1 })`, but not on
`b.c.set(3)` or `list.push(11)`; adding `structure: true` makes `list.push(11)` re-run it too.

Leaves (`StateLeaf`) are core `Signal`s with the tree-node brand added; every read of a leaf is the same, whatever the options.
Child nodes are reached through properties (`x.key`) and `list.at(i)` / `list[i]`. For signals that may come
from outside the tree (plain `state()` / `computed()` / `toSignal()`, or future standard
signals), use [`readValue`](./node.ts): it passes the options to a tree node and calls plain `get()` on anything else.

## What counts as an object vs. a leaf

- A **`StateObject`** is a plain object (`{ ... }` literal, or `Object.create(null)`).
- **Arrays** become a `StateArray` (per-element nodes + tracked structure).
- Everything else — numbers, strings, booleans, `null`, `undefined`, class instances, functions — is
  a **leaf**, stored as-is in a `state()`. Class instances are *not* walked; replace them with
  `.set(...)`.

## API

### `store(value, options?)`

Converts a value into its `Store`. Reach into leaves to read or write them:

```ts
a.b.c.d.get();  // 1 (tracked read)
a.b.c.d.set(5); // write the leaf
a.get({ depth: 'all' });  // { b: { c: { d: 5 } } } (tracked read)
```

`options` is forwarded to every leaf `state()` (e.g. custom `equals`); it has no effect on
containers. `options.depth` and `options.structure` (the same [`DepthOptions`](../../../../core/src/reactive/signal/depth.ts)
as reads, and the same [rule](#the-rule)) control how far the tree is built. Build defaults to `depth: 'all'`, reads to `0`:

| Options | Result | Notifies when |
|---|---|---|
| `{ depth: 'all' }` (default) | Every nested object / array is a node | any leaf changes (`get({ depth: 'all' })`), or structure |
| `{ depth: 1 }` | Root is a `StateObject` / `StateArray`; each member is a **leaf** holding its value as-is | a member is replaced, or a member is added / removed |
| `{ depth: 0 }` | The whole value is **one leaf** `Signal`, whatever its shape | the value is replaced |
| `{ depth: 0, structure: true }` | Root is a `RawArray` / `RawObject` whose members are **bare values** (no node each) | any edit of the container (`set()` for `get()`) |
| `{ depth: n }` | Nodes `n` levels down; a container below that is one leaf | as above, at each node |
| `{ depth: n, structure: true }` | + the containers at the last level are `RawArray` / `RawObject` nodes | as above |

```ts
const data = { id: 1, user: { name: 'Ada', tags: ['a'] } };

const all = store(data);                          // default
all.user.name.set('Bob');                         // notifies readers of user.name

const shallow = store(data, { depth: 1 });
shallow.user.get();                               // data.user (raw reference, not walked)
shallow.user.set({ name: 'Bob', tags: [] });      // replace the member: notifies
shallow.user.get().name = 'Zed';                  // in-place mutation: no signal
shallow.set({ id: 2 });                           // patches members, like any container
shallow.get({ depth: 'all' });                    // { id: 2, user: ... }

const value = store(data, { depth: 0 });          // a plain State<typeof data>
value.set({ ...data, id: 2 });                    // only replacement notifies

const ids = store([1, 2, 3], { depth: 0, structure: true }); // a list of raw items: no state per item
ids.push(4);                                      // notifies readers of ids.get({ structure: true })
ids.at(0);                                        // 1, the bare value; ids[0] too
```

Use `{ depth: 1 }` / `{ depth: 0 }` for large or opaque data you replace wholesale (rows from a server, a
parsed document) and don't want a node per field, and `{ depth: 0, structure: true }` for a long list of primitives or
records you only edit as a list. Notes:

- A tree built below `'all'` does not walk its raw members, so **circular references inside a raw value
  are not rejected** (full trees still reject them), and calling `changes.dirty` on such a value
  would recurse forever when comparing it.
- **Bare members** (`structure` at the last level) make a `RawArray` / `RawObject`: `list.at(i)`, `list[i]` and `obj.key`
  are the values themselves, with no signal each. Edit through the container (`push`, `splice`, `set`, `update`,
  `delete`, ...); any edit notifies `get({ structure: true })` and `get({ depth: 'all' })`, only `set()` notifies
  `get()`, and `at(i)` re-runs when the value at `i` changes. `check` / `changes` work on the container as a whole
  (`changes.reset` restores it), but members have no `check` / `changes` / `formUi`, a node cannot be a member
  (`TypeError`), and `map()` follows a raw list as described next.
- **`map()` over a raw list, without `key`:** the list has no `[ROWS]`, so `map(list, row)` takes the plain-signal path:
  slot `i` shows item `i`. That path reads the list with `{ structure: true }`, so `push` / `splice` / `set` all re-render
  it, and the list reports its edits (`[CHANGES]`), so `row(item, index)` runs only for the slots an edit changes: a `push`
  runs one row, an insert or remove runs the rows from there to the end, a replaced item runs one, `set()` runs all. A
  reorder re-renders the slots it crosses rather than moving their DOM; this is the only mode for primitives.
- **With `key`** (`store(people, { depth: 0, structure: true, key: p => p.id })`): the items must be objects and keys
  unique (a write that repeats one, or adds a non-object, throws). The list is then a row source with the edit log
  (`[ROWS]`, `[CHANGES]`), and `map(list, row)` keys each row by its **item object**: a reorder moves the DOM, and
  `row(item)` runs once per object. An item you replace (`set()` with a refetched list, `splice`) is a new object, hence a
  new row, even with the same id; there is no node to keep, so unlike a `{ depth: 'all' }` list `set()` does not reuse
  rows by key. Editing an item in place does not notify; replace it. Use a `{ depth: 'all' }` list when rows hold state.
- Reads collapse with the depth: the read depth is capped by the build depth. On a **`{ depth: 0 }`** tree every read is the
  same, `valid` / `errors` / `pending` equal their `all*` aggregates (a leaf has no children),
  and `changes.dirty` is the single deep comparison of the value. On a **`{ depth: 1 }`** tree
  `get({ depth: 'all' })` is `get({ depth: 1 })`: both track structure (keys / items added or removed) and replacement
  of a member. A raw object / array member is not walked: mutating it in place does not notify.
  An **adopted deep node** is the exception: it is still a deep node, so writes inside it notify
  the shallow parent through its own read. `get()` tracks only replacement of the member record.
- Depth is fixed at build time and applies to members created later too (`set()` with a new key,
  `push()`): in a `{ depth: 1 }` tree they are leaves.
- Depth composes: an existing node passed as a member is adopted with the depth it was built
  with, so a full parent can hold shallow children:

  ```ts
  const big = store({ rows: [...] }, { depth: 1 });
  const page = store({ title: 'T', big });  // full parent, `big` stays at depth 1
  page.big.rows.get();                      // raw array (one leaf)
  page.get({ depth: 'all' });               // includes big's rows
  ```
- Types follow the options: `StoreOf<T, O>` (members of a `{ depth: 1 }` tree are `StateLeaf`s;
  `{ depth: 0 }` gives `StateLeaf<T>`). The type tracks literal depths up to 12; a non-literal `depth: number` reads as
  `'all'`. A partial-depth `set()` takes `Partial<T>`.

### `node.set(partial)`

**Objects:** patches in place — existing members get `.set(value)` (recursing), keys **omitted**
from `partial` are left unchanged, and **unknown keys become new members**. Each touched leaf
notifies independently, so sibling subtrees skip work. Remove a member with `obj.delete(key)`.

**Arrays:** replaces contents, reusing item nodes by index (see [`array/`](./array/README.md)).

**Leaves:** `partial` is the whole value, same as a plain `state()`.

```ts
a.set({ b: { c: { d: 9 } } }); // only a.b.c.d changes
a.b.c.set({ d: 10 });          // scoped to the `c` object
a.b.c.set({ e: 1 });           // adds member `e`
a.b.c.delete('e');             // removes it
a.b.c.d.set(11);               // leaf: replace the whole value
```

### `undefined` and `null`

| Node | Write | Read after write |
| --- | --- | --- |
| **Leaf** | `leaf.set(undefined)` / `leaf.set(null)` | `undefined` / `null` |
| **Leaf** (via object partial) | `obj.set({ leaf: undefined })` | Same — value is forwarded to the member |
| **Object** (whole node) | `obj.set(undefined)` / `obj.set(null)` | `get()` / `peek()` read as `undefined` / `null` until restored |
| **Object** (restore) | `obj.set({ ... })` with an object partial | Reassembled from members |

Clearing an object keeps its member nodes (`a.b.c.d` still works); writes to them are hidden from
the object's deep read until it is restored. At **init**, `null` and `undefined` are leaves — include
the key explicitly if you need a reactive slot that starts empty.

### `node.update(fn)`

Reads with `.peek()`, passes it to `fn`, and `.set()`s the result back.

```ts
a.b.c.d.update((prev) => prev + 1);
a.b.c.update((prev) => ({ d: prev.d + 1 }));
```

## Validation

Every node (leaf, object, array) can carry validators. Reads (`get()` at any depth) always
return the plain value; errors live on the node, not on the value.

| Member | Role |
| --- | --- |
| `node.check.validators` | `State<Validator<T>[]>`; `node.check.validators.set([...])`. A validator takes the node's raw value and returns an error, an array of errors, or nothing. |
| `node.check.errors.get()` | Tracked `{ flag, message }[]` from this node's **own** validators (`[]` when valid). |
| `node.check.valid.own.get()` | Tracked boolean: this node's **own** validators report no errors. |
| `node.check.valid.get()` | Tracked boolean: this node and every descendant has no errors. Same as `errors.all.get().length === 0`, but cheaper and only notifies when the boolean flips. |
| `node.check.errors.all.get()` | Tracked `{ flag, message, path }[]` for the node and all descendants, leaf first (each subtree in key/index order, then the node's own errors). `path` is relative to this node (`[]` = itself). |

```ts
const required: Validator<string> = (v) => (v ? undefined : { flag: flags.valueMissing, message: 'Required' });

const form = store({ user: { name: '' }, tags: ['a', ''] });
form.user.name.check.validators.set([required]);
form.check.validators.set([(v) => (v.tags.length ? undefined : { flag: flags.valueMissing, message: 'No tags' })]);

form.user.name.get();   // '' (plain value)
form.user.check.valid.get();  // false (descendant `name` has an error)
form.check.errors.all.get();   // [{ flag: flags.valueMissing, message: 'Required', path: ['user', 'name'] }]
```

A `Validator` takes only the node's value. To configure one (limits, message), write a factory that
closes over the config and returns the validator:

```ts
const range = (min: number, max: number, message = `Must be between ${min} and ${max}`): Validator<number> =>
	(value) => (value >= min && value <= max ? undefined : { flag: flags.customError, message });

const form = store({ age: 1 });
form.age.check.validators.set([range(2, 8, 'value must be between 2 and 8')]);

form.age.check.errors.get(); // [{ flag: flags.customError, message: 'value must be between 2 and 8' }]
form.age.set(5);
form.age.check.valid.own.get();  // true
```

Branch validators see the raw subtree value, so cross-field checks work while a child is invalid.
Plain signals mixed into a tree have no validation and count as valid.

## Change tracking: `dirty` and `reset()`

Provided by `@std-ui/ext`: `store(...).with(changes)` adds `node.changes` (`dirty.get()`, `initial.get()`,
`reset(next?)`) to every node, next to `node.check`. Not part of the data: a deep read never contains it.
Details: [`changes`](../features/changes/README.md).

## Form UI: `touched`, `readonly`, `disabled`

Provided by `@std-ui/ext`: `store(...).with(formUi)` adds `node.formUi` (`touched`, `readonly`,
`disabled` flags plus `touch()` / `touchAll()`) to every node. The state only holds the flags;
`formBind()` shows them on the bound element. Details:
[`formUi`](../features/form-ui/README.md).

## Notes / gotchas

- Member access (`a.b`) is untracked; it returns the node. API names (`set`, `update`, `peek`,
  `delete`, `check`, `changes`, `_`) win over members of
  the same name; reach a shadowed member with `a._.name` (see [`object/`](./object/README.md)).
- Object partial `.set()` assumes the value under an existing key matches that member's kind
  (object vs leaf); it does not convert a leaf into an object or vice versa.
- **Existing nodes are adopted (composition).** A member that is already a tree node, e.g.
  `store({ a: store({ x: 1 }) })`, is used as-is: the parent's deep read, `check` and
  `changes` include it, so you can build a tree from independently owned nodes. The node is
  **shared, not copied**; writes through either owner affect both, and it can sit under several
  parents (a node under two keys reports its validation errors under both paths). Plain core
  signals (`state()`, `computed()`) are not nodes and stay leaf values.
- **A node is plain data to its parent.** Adoption only happens when a member is *built*:
  at construction, or for a new key / item. From the parent's view, `address` in
  `store({ address: addr })` has the type `{ city: string }` (`Plain<T>`), so `set()` takes
  plain data and cannot swap in another node. `user.set({ address: { city: 'Rome' } })` writes
  into the adopted node (and so into everything sharing it); `user.changes.reset()` writes the
  initial plain value back into it the same way. To change which node is used, build a new tree.
- **Cycles through nodes are rejected.** A new key / item that is, or contains, its prospective
  parent (e.g. a node holding the parent) throws a `TypeError`.
- **A node can't be written into an existing member.** `set()` on an existing key (object) or
  index (array) with a node throws a `TypeError` instead of storing it. Without the guard a leaf
  would keep the node *function* as its value (not reactive, dropped by `JSON.stringify`), and
  an object member would read the node's method names (`get`, `peek`, ...) as keys. The check
  runs before anything is written, so a rejected `set()` leaves the tree unchanged.

  ```ts
  const c = store<Record<string, unknown>>({ link: undefined });
  const d = store({ x: 1 });
  c.set({ link: d });  // TypeError: `link` already exists; use a new key to adopt `d`
  c.set({ other: d }); // OK: new key, `d` is adopted (c.other === d)
  ```
- **Circular references are rejected.** `store()` (and `set()` with a new key) throws a
  `TypeError` if an object/array contains itself, e.g. `b.parent === a` where `a.b === b`. Why:
  the tree is finite plain data, so a back-reference can't be a node (infinite tree), and
  treating it as a leaf would hold a raw, non-reactive copy that goes stale and makes
  deep reads, `check` and `changes` skip everything behind it. Store an id instead, or keep the
  back-reference outside the state. Shared non-circular references are fine; each occurrence
  becomes its own independent node (identity is not preserved).

