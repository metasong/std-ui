# `linkSignal` — writable signals linked to a source

One function, three shapes. It follows Angular's `linkedSignal` for the derived form and adds a form for
linking two signals that already exist. `import { linkSignal } from '@std-ui/core'`.

| Call | Returns | Use |
| --- | --- | --- |
| `linkSignal(source, options?)` | `LinkedSignal<T>` | New writable signal that follows `source`. |
| `linkSignal(source, { convert, convertBack? })` | `LinkedSignal<T>` | Same, with the value converted. |
| `linkSignal(source, target, options?)` | `unlink()` | Keep two existing writable signals in sync. |

The second argument selects the form: a writable signal means the two-signal form, a plain object means options.

## New signal from a source

`source` is a signal or a getter. The result holds the source value; `set()` / `update()` replace it until the
source changes, which resets it. A source change that its `equals` deems equal does not reset.

```ts
const src = state(1);
const linked = linkSignal(src);
linked.set(10);   // 10
src.set(2);       // linked is 2 again
```

| Option | Role |
| --- | --- |
| `convert(source, previous?)` | Source value to linked value. `previous` is the last `{ source, value }` pair, absent on the first run. Runs untracked, so signals read inside it do not trigger it. |
| `convertBack(value)` | Linked value to source value. If `source` is a writable signal, `set()` writes `convertBack(value)` to it and the linked value follows; otherwise `set()` is a local override as above. |
| `equals` | As for `state()` / `computed()`. |

```ts
const c = state(20);
const f = linkSignal(c, { convert: v => v * 9 / 5 + 32, convertBack: v => (v - 32) * 5 / 9 });
f.set(212);       // c is 100, f follows
```

| `cut.toTarget` | What stops the source from moving the linked signal, for good: `'source'` (initial value only), `'target'` (the first `set()` on it), or any signal (cuts when it changes). |
| `cut.toSource` | What stops `set()` from writing through to the source (then it is a local override): `'source'` or any signal, changed by anyone but the link. Needs `convertBack`. |

```ts
linkSignal(src, { cut: { toTarget: 'source' } });  // takes src's value once
linkSignal(src, { cut: { toTarget: 'target' } });  // follows src until the first manual set()
```

A `LinkedSignal` is a `Computed` with `set` / `update`, and is accepted wherever a writable signal is (bind, attributes).

## Two existing signals

```ts
const unlink = linkSignal(a, b);                              // two-way
linkSignal(a, b, { direction: 'sourceToTarget' });            // a -> b only
linkSignal(a, b, { direction: 'targetToSource' });            // b -> a only
linkSignal(celsius, fahrenheit, { convert: c => c * 9 / 5 + 32, convertBack: f => (f - 32) * 5 / 9 });
```

| Option | Role |
| --- | --- |
| `direction` | `'twoWay'` (default), `'sourceToTarget'`, `'targetToSource'`. |
| `convert(source)` | Source value to target value. |
| `convertBack(target)` | Target value to source value. |
| `cut.toTarget` / `cut.toSource` | A signal whose change cuts that direction for good. See below. |

### Cutting a link

```ts
linkSignal(a, b, { direction: 'sourceToTarget', cut: { toTarget: a } }); // b gets a's initial value only
linkSignal(a, b, { direction: 'sourceToTarget', cut: { toTarget: b } }); // a manual b.set() stops a from writing b
```

The cut is checked before the write, so the change that triggers it is not propagated. The link's own writes
never count as a change of the cut signal. The other direction keeps running. Any signal may be the cut signal.

## Notes

- Initial sync: `source` wins for `twoWay` and `sourceToTarget`, `target` wins for `targetToSource`. If both change
  in the same tick, `source` wins.
- Each direction is one `effect`, so writes arrive in a microtask, not synchronously.
- A write is skipped when the other side already holds the converted value, so a lossy conversion
  (`1.4` to `'1'`) does not overwrite the original with `1`.
- Without a converter the two sides must hold the same type. A missing converter passes the value through unchanged,
  so give both when `S` and `T` differ.
- Links and cuts are in-memory only. After a page refresh your code runs again and the link is back as first
  created, fully uncut, with the initial sync redone. A cut is not restored; to persist one, save your own flag
  and skip the `linkSignal` call (or pass `direction`) when it is set.
- The link lives until `unlink()`: call it when the owner goes away.
