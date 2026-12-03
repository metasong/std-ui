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
	console.log(a.deep()); // { b: { c: { d: 1 } } }
});

a.b.c.d.set(2); // d notifies -> c, b, a deep() dirty -> effect re-runs
```

## Reads on every container

Objects and arrays share the same tracking dial. Every read returns the same plain value; only
what it re-runs on differs. `deep(levels)` counts how many levels below the node are tracked:

| Read | Re-runs on |
| --- | --- |
| `x.get()` | replacement only (like a plain `state(value)`) |
| `x.deep(0)` | + structural change (key add/delete, push/splice/reorder): the structure-only read |
| `x.deep(1)` | + the value of each **leaf** member (setting a leaf replaces that item). An object / array member is not tracked inside. |
| `x.deep(n)` | + the same, `n - 1` levels into object / array members |
| `x.deep()` | + any value change below, recursively (`deep(Infinity)`) |
| `x.peek()` | never (deep untracked snapshot) |

### `deep(0)` is the structure read, not `get()`

The reads add up, each one including the one before:

| Read | = | Adds |
| --- | --- | --- |
| `get()` | | replacement of the node |
| `deep(0)` | `get()` | structural change: a key or item added, deleted, moved |
| `deep(1)` | `deep(0)` | the value of each leaf member |
| `deep(n)` | `deep(n - 1)` | the next ring of containers opened |

`deep(0)` is a deliberate special case, the structure read: it is not `get()`, because `get()` tracks replacement of the node
only and misses an in-place `delete` or `push`. Use `deep(0)` to follow which members exist, for example to subscribe to
each member yourself or to list the keys of a form; use `deep(1)` when the leaf values matter too.

### What `levels` means

`levels` is how many levels of children the read looks at, counted from the node you call it on (depth 0).
Three kinds of node, three outcomes:

- **Tracked.** The node you read, and every container it opens: its **membership** (which keys / items exist). A leaf
  at a level you look at: its **value**.
- **Opaque.** A container child at the last level you look at. That it exists is part of its parent's membership;
  nothing inside it is tracked.
- **Not looked at.** Everything below an opaque container.

Example tree, used in both pictures: `{ a: 1, b: { c: 2, d: { e: 3 } }, list: [10] }`.

`root.deep(1)`: looks at depth 1. `b` and `list` are opaque, so a write to `b.c` or `list[0]` does not re-run it.

Colour is the `deep(n)` that first tracks the node: blue `0`, green `1`, amber `2`, red `3`. A dashed white box is opaque;
a grey dotted box is not looked at. A frame is the depths a read looks at, and frames nest: `deep(1)` looks at depth 0-1,
which contains depth 0, so a deeper read looks at everything a shallower one does. Each node says which `deep(n)` first
tracks it.

```mermaid
flowchart TD
  subgraph T1["deep(1): depth 0-1"]
    a["a = 1<br/>value<br/>when deep(1)"]
    b["b<br/>opaque at deep(1)<br/>membership when deep(2)"]
    list["list<br/>opaque at deep(1)<br/>membership when deep(2)"]
    subgraph T0["deep(0): depth 0"]
      root["root<br/>membership<br/>when deep(0)"]
    end
  end
  subgraph OFF["depth 2+: not read"]
    c["c = 2"]
    d["d"]
    l0["list[0] = 10"]
    e["e = 3"]
  end
  root --> a & b & list
  b -.-> c & d
  list -.-> l0
  d -.-> e
  classDef r0 fill:#d6eaff,stroke:#2b6cb0,stroke-width:2px
  classDef r1 fill:#d9f5e1,stroke:#2f855a,stroke-width:2px
  classDef opaque fill:#fff,stroke:#555,stroke-dasharray:5 3
  classDef off fill:#f4f4f4,stroke:#999,color:#888,stroke-dasharray:2 4
  class root r0
  class a r1
  class b,list opaque
  class c,d,l0,e off
  style T0 fill:none,stroke:#888
  style T1 fill:none,stroke:#888
  style OFF fill:none,stroke:#bbb
```

`root.deep(2)`: one more level. `b` and `list` are opened, so their membership and their leaf children are tracked. `d`, now at
the last level, is opaque.

Same colours and frames. `deep(2)` looks at depth 0-2, which contains depth 0-1, which contains depth 0. `b` is at depth 1
but its membership is tracked only from `deep(2)` (amber): at `deep(1)` it was opaque. Amber is what `deep(2)` adds.

```mermaid
flowchart TD
  subgraph T2["deep(2): depth 0-2"]
    c["c = 2<br/>value<br/>when deep(2)"]
    d["d<br/>opaque at deep(2)<br/>membership when deep(3)"]
    l0["list[0] = 10<br/>value<br/>when deep(2)"]
    subgraph T1["deep(1): depth 0-1"]
      a["a = 1<br/>value<br/>when deep(1)"]
      b["b<br/>opaque at deep(1)<br/>membership when deep(2)"]
      list["list<br/>opaque at deep(1)<br/>membership when deep(2)"]
      subgraph T0["deep(0): depth 0"]
        root["root<br/>membership<br/>when deep(0)"]
      end
    end
  end
  subgraph OFF["depth 3+: not read"]
    e["e = 3"]
  end
  root --> a & b & list
  b --> c & d
  list --> l0
  d -.-> e
  classDef r0 fill:#d6eaff,stroke:#2b6cb0,stroke-width:2px
  classDef r1 fill:#d9f5e1,stroke:#2f855a,stroke-width:2px
  classDef r2 fill:#fff3cd,stroke:#b7791f,stroke-width:2px
  classDef opaque fill:#fff,stroke:#555,stroke-dasharray:5 3
  classDef off fill:#f4f4f4,stroke:#999,color:#888,stroke-dasharray:2 4
  class root r0
  class a r1
  class b,list,c,l0 r2
  class d opaque
  class e off
  style T0 fill:none,stroke:#888
  style T1 fill:none,stroke:#888
  style T2 fill:none,stroke:#888
  style OFF fill:none,stroke:#bbb
```

Each `deep(n)` tracks everything `deep(n - 1)` does, plus a ring more. A box is what that level adds; the boxes nest, so
`deep(2)` is everything inside its box, including `deep(1)` and `deep(0)`:

```mermaid
flowchart TD
  subgraph D3["deep(3) adds: d membership, e value"]
    d["d<br/>membership"]
    e["e = 3<br/>value"]
    subgraph D2["deep(2) adds: b, list membership; c, list[0] values"]
      b["b<br/>membership"]
      list["list<br/>membership"]
      c["c = 2<br/>value"]
      l0["list[0] = 10<br/>value"]
      subgraph D1["deep(1) adds: a value"]
        a["a = 1<br/>value"]
        subgraph D0["deep(0): root membership"]
          root["root<br/>membership"]
        end
      end
    end
  end
  classDef r0 fill:#d6eaff,stroke:#2b6cb0
  classDef r1 fill:#d9f5e1,stroke:#2f855a
  classDef r2 fill:#fff3cd,stroke:#b7791f
  classDef r3 fill:#fde2e2,stroke:#c53030
  class root r0
  class a r1
  class b,list,c,l0 r2
  class d,e r3
```

Every node, by the smallest `n` that tracks it:

| Node | Tracks | `deep(0)` | `deep(1)` | `deep(2)` | `deep(3)` |
| --- | --- | :-: | :-: | :-: | :-: |
| `root` | membership | yes | yes | yes | yes |
| `a` (leaf, depth 1) | value | | yes | yes | yes |
| `b` (object, depth 1) | membership | | | yes | yes |
| `list` (array, depth 1) | membership | | | yes | yes |
| `c` (leaf, depth 2) | value | | | yes | yes |
| `list[0]` (leaf, depth 2) | value | | | yes | yes |
| `d` (object, depth 2) | membership | | | | yes |
| `e` (leaf, depth 3) | value | | | | yes |

A container at depth `k` is tracked from `deep(k + 1)`, a leaf at depth `k` from `deep(k)`. `deep()` is every row.
The one exception is the node you read: it is always opened, so its membership is tracked from `deep(0)`, which is also the
only level that looks at no children. That is by design: `deep(0)` is `get()` plus structure, and `deep(1)` is `deep(0)` plus leaf values.
A container child stays opaque at the last level so that `deep(1)` on a long list of
object rows does not subscribe to every row.

`x.get()` is none of these. It tracks only replacement of `x` itself, so a key deleted or an item pushed does not re-run it.

Leaves (`StateLeaf`) are core `Signal`s with `deep()` added; every read of a leaf is the same.
Child nodes are reached through properties (`x.key`) and `list.at(i)` / `list[i]`. For signals that may come
from outside the tree (plain `state()` / `computed()` / `toSignal()`, or future standard
signals), use [`readValue`](./node.ts).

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
a.b.c.d();      // 1 (tracked read)
a.b.c.d.set(5); // write the leaf
a.deep();       // { b: { c: { d: 5 } } } (tracked read)
a.get().b === a.b;  // true: `()` on a container returns its child nodes
```

`options` is forwarded to every leaf `state()` (e.g. custom `equals`); it has no effect on
containers. `options.depth` controls how deep the tree is built:

| `depth` | Result | Notifies when |
|---|---|---|
| `'deep'` (default) | Every nested object / array is a node | any leaf changes (`deep()`), or structure (`deep(0)`) |
| `'shallow'` | Root is a `StateObject` / `StateArray`; each member is a **leaf** holding its value as-is | a member is replaced, or a member is added / removed |
| `'value'` | The whole value is **one leaf** `Signal`, whatever its shape | the value is replaced |

```ts
const data = { id: 1, user: { name: 'Ada', tags: ['a'] } };

const deep = store(data);                         // default
deep.user.name.set('Bob');                              // notifies readers of user.name

const shallow = store(data, { depth: 'shallow' });
shallow.user.get();                                         // data.user (raw reference, not walked)
shallow.user.set({ name: 'Bob', tags: [] });            // replace the member: notifies
shallow.user.get().name = 'Zed';                            // in-place mutation: no signal
shallow.set({ id: 2 });                                 // patches members, like any container
shallow.deep();                                         // { id: 2, user: ... }

const value = store(data, { depth: 'value' });    // a plain State<typeof data>
value.set({ ...data, id: 2 });                          // only replacement notifies
```

Use `'shallow'` / `'value'` for large or opaque data you replace wholesale (rows from a server, a
parsed document) and don't want a node per field. Notes:

- A shallow or value tree does not walk its members, so **circular references inside a raw value
  are not rejected** (deep trees still reject them), and calling `changes.dirty` on such a value
  would recurse forever when comparing it.
- Reads collapse with the depth. On a **`'value'`** tree, `()` and `deep()` are the
  same read, `valid` / `errors` / `pending` equal their `all*` aggregates (a leaf has no children),
  and `changes.dirty` is the single deep comparison of the value. On a **`'shallow'`** tree
  `deep()` is `deep(1)`: both track structure (keys / items added or removed) and replacement
  of a member. A raw object / array member is not walked: mutating it in place does not notify.
  An **adopted deep node** is the exception: it is still a deep node, so writes inside it notify
  the shallow parent through its own `deep()`. `()` tracks only replacement of the member record.
- Depth is fixed at build time and applies to members created later too (`set()` with a new key,
  `push()`): in a shallow tree they are leaves.
- Depth composes: an existing node passed as a member is adopted with the depth it was built
  with, so a deep parent can hold shallow children:

  ```ts
  const big = store({ rows: [...] }, { depth: 'shallow' });
  const page = store({ title: 'T', big });  // deep parent, `big` stays shallow
  page.big.rows.get();                                // raw array (one leaf)
  page.deep();                                    // includes big's rows
  ```
- Types follow the depth: `StoreOf<T, D>` (members of a shallow tree are `StateLeaf`s;
  `'value'` gives `StateLeaf<T>`). Shallow `set()` takes `Partial<T>`.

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
| **Object** (whole node) | `obj.set(undefined)` / `obj.set(null)` | `deep()` / `peek()` read as `undefined` / `null` until restored |
| **Object** (restore) | `obj.set({ ... })` with an object partial | Reassembled from members |

Clearing an object keeps its member nodes (`a.b.c.d` still works); writes to them are hidden from
the object's `deep()` until it is restored. At **init**, `null` and `undefined` are leaves — include
the key explicitly if you need a reactive slot that starts empty.

### `node.update(fn)`

Reads with `.peek()`, passes it to `fn`, and `.set()`s the result back.

```ts
a.b.c.d.update((prev) => prev + 1);
a.b.c.update((prev) => ({ d: prev.d + 1 }));
```

## Validation

Every node (leaf, object, array) can carry validators. Reads (`()`, `deep()`) always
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
`reset(next?)`) to every node, next to `node.check`. Not part of the data: `deep()` never contains it.
Details: [`changes`](../features/changes/README.md).

## Form UI: `touched`, `readonly`, `disabled`

Provided by `@std-ui/ext`: `store(...).with(formUi)` adds `node.formUi` (`touched`, `readonly`,
`disabled` flags plus `touch()` / `touchAll()`) to every node. The state only holds the flags;
`formBind()` shows them on the bound element. Details:
[`formUi`](../features/form-ui/README.md).

## Notes / gotchas

- Member access (`a.b`) is untracked; it returns the node. API names (`set`, `update`, `peek`,
  `deep`, `delete`, `check`, `changes`, `_`) win over members of
  the same name; reach a shadowed member with `a._.name` (see [`object/`](./object/README.md)).
- Object partial `.set()` assumes the value under an existing key matches that member's kind
  (object vs leaf); it does not convert a leaf into an object or vice versa.
- **Existing nodes are adopted (composition).** A member that is already a tree node, e.g.
  `store({ a: store({ x: 1 }) })`, is used as-is: the parent's `deep()`, `check` and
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
  an object member would read the node's method names (`deep`, `peek`, ...) as keys. The check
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
  `deep()` / `check` / `changes` skip everything behind it. Store an id instead, or keep the
  back-reference outside the state. Shared non-circular references are fine; each occurrence
  becomes its own independent node (identity is not preserved).

