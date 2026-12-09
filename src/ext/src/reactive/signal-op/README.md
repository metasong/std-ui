# `signal-op` — operators and sources around signals

Small RxJS-style helpers for signals. Anything `computed()` or `equals` already does (`map`, `filter`, `combineLatest`, `startWith`, `distinctUntilChanged`) is deliberately missing. These cover what needs time, state or a subscription.

All of them build on [`toSignal`](../to-signal/README.md): operators build a `ToSignal` per stage (callable read, `.peek()`, `.check`, `.dispose()`), sources return a `Subscribable` for `toSignal`. Call them outside a reactive context and `dispose()` (or pass `onCleanup`) when the owner goes away.

## Operators (signal in, signal out)

Operators are curried: `debounced(300)` returns a function from a signal to a new signal. Run them through `pipe`.

| Operator | Result |
|----------|--------|
| `debounced(ms)` | Updates `ms` after the last change (trailing edge). |
| `throttled(ms)` | At most one update per `ms`: leading change passes, the rest collapse into one trailing update. |
| `delayed(ms)` | Every change shown `ms` later, in order. Same-tick bursts arrive as one change. |
| `previous([{ initialValue }])` | Value before the latest change. |
| `pairwise([{ initialValue }])` | `[previous, current]` after each change. |
| `scan(reducer, seed)` | Accumulator folded over each change. |
| `latch(predicate[, { initialValue }])` | Last value that passed `predicate`. Type-guard overload narrows. |
| `sample(trigger)` | Snapshot of the source each time `trigger` changes. |

```ts
const query = state('');
const search = pipe(query, debounced(300));
const history = pipe(query, pairwise());
const total = pipe(clicks, scan((sum: number, n: number) => sum + n, 0));
```

- Except `previous`, `pairwise` and `latch`, the result starts at the source's current value (never `undefined`).
- A throwing source or reducer puts the result in error and ends the subscription.
- Options are `ToSignalOptions` minus `initialValue` (`equals`, `onCleanup`, ...), passed as the last argument of the operator.
- `track` (all operators except `sample`) is what a store node source is tracked for: `node.get(track)`. The default reads the node plainly, which tracks replacement only; `{ depth: 'all' }` also reacts to edits inside it. No effect on plain signals. Only the first operator of a chain reads a node; later stages are plain signals.
  ```ts
  const changes = obj.pipe(scan((c: number) => c + 1, 0, { track: { depth: 'all' } }));
  ```

### `pipe(source, ...operators)`

Every stage is a real signal. `pipe` returns the last one, and `.stages` lists all of them in order, typed per position, so a middle stage can be read, `peek()`ed or `check`ed.

```ts
const s = pipe(query, previous(), debounced(300));
s.get();             // last stage
s.stages[0].peek();  // the previous() stage
onCleanup(s.dispose);
```

- `s.dispose()` disposes every stage, last first. Ownership stays explicit: register it once with `onCleanup`, as with `toSignal`.
- `s.stages[i].dispose()` on a middle stage stops that stage only; it keeps its last value and later stages keep theirs.
- If an operator throws while the chain is built, the stages already made are disposed before the error propagates.
- Needs at least one operator. Stage types are tracked up to 8; 9 or more compile, but `.stages` and the result are `any`.
- `pipe` lives in `@std-ui/core` (re-exported here). `State` and `Computed`, so every `ToSignal` too, have `.pipe(...ops)`, which is `pipe(thatSignal, ...ops)` with the same overloads. It starts a separate chain: its `dispose()` covers only the new stages, not the upstream ones. A `store()` node has no method; use the function.
- An operator is any `(previousStage) => stage`, where a stage is readable and has `dispose()`. Stage types are the operators' own return types, so `.stages[i].check` stays typed.
  ```ts
  const s = pipe(query, debounced(300));
  const t = s.pipe(previous());
  onCleanup(t.dispose);
  onCleanup(s.dispose);
  ```
- Under the proposed `|>` (Hack pipes), curried operators need an extra call: `query |> pipe(%, debounced(300))`.
### Same-tick writes collapse

Operators read the source in an `effect`, and effects re-run in one microtask batch. Writes in the same synchronous burst reach the operator as one change: the latest value. Intermediate values were never observed.

```ts
const clicks = state(0);
const total = pipe(clicks, scan((acc: number, v: number) => acc + v, 0)); // 0

clicks.set(1);
clicks.set(2);
clicks.set(3); // same tick
// after the flush: total is 3, not 6 (reducer saw only 3)

const n = state(1);
const p = pipe(n, previous());
n.set(2);
n.set(3); // same tick
// after the flush: p is 1, not 2
```

This is by design: a signal is state, not an event stream, and `Signal.State` does not report the old value on a write. Writes spaced across ticks (awaits, timers, user events) are each seen.

| Want | Use |
|------|-----|
| Fold every event (counter, sum, log) | Update a `state` at the write site: `count.update(n => n + 1)`. Or use an event source (`fromEvent`) and fold there. |
| Count writes | `state.update(n => n + 1)` at the write site. |
| Last observed vs. current value | `previous`, `pairwise`, `scan`, with updates spaced across ticks. |

## Sources (for `toSignal`)

| Source | Emits |
|--------|-------|
| `fromEvent(target, type[, listenerOptions])` | Each event. Nothing until the first one, so set `initialValue`. |
| `fromEventState(target, type, read[, listenerOptions])` | `read()` on subscribe and after every event. For state that changes with an event. |
| `fromInterval(ms)` | Tick count `0, 1, 2, ...` every `ms`. |
| `fromMediaQuery(query)` | `matches` now and whenever it flips. Calls `matchMedia` on subscribe, so it is safe to import under SSR. |

```ts
const width = toSignal(fromEventState(window, 'resize', () => innerWidth));
const lastClick = toSignal(fromEvent<MouseEvent>(button, 'click'), { initialValue: null });
const dark = toSignal(fromMediaQuery('(prefers-color-scheme: dark)'));
```

- None completes or errors; only `dispose()` (or `onCleanup`) removes the listener or timer.
- `listenerOptions` is `AddEventListenerOptions`; the same object is used to remove the listener.

## Interop (signal out)

| Helper | Result |
|--------|--------|
| `toObservable(sig)` | `subscribe()` + `'@@observable'`, so RxJS `from()` accepts it. Current value on subscribe, then each change. |
| `toAsyncIterable(sig[, { signal }])` | `for await` loop over the current value and changes. Conflating: a slow consumer sees only the latest value. `break` or abort unsubscribes. |

## Files

| File | Role |
|------|------|
| [`from-signal.ts`](./from-signal.ts) | Shared core: signal to `Subscribable` through an `effect`, plus `toDefinedSignal` |
| [`debounced.ts`](./debounced.ts), [`throttled.ts`](./throttled.ts), [`delayed.ts`](./delayed.ts) | Time operators |
| [`previous.ts`](./previous.ts), [`scan.ts`](./scan.ts), [`latch.ts`](./latch.ts), [`sample.ts`](./sample.ts) | State operators |
| [`from-event.ts`](./from-event.ts), [`from-interval.ts`](./from-interval.ts), [`from-media-query.ts`](./from-media-query.ts) | Sources |
| [`to-observable.ts`](./to-observable.ts), [`to-async-iterable.ts`](./to-async-iterable.ts) | Interop |
| [`index.ts`](./index.ts) | Exports |
