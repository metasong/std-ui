# `signal-source` — signals from events and timers

Each source returns a `ToSignal` directly (callable read, `.peek()`, `.check`, `.dispose()`); options are `ToSignalOptions`. Operators that transform signals live in [`../signal-op`](../signal-op/README.md).

| Source | Value |
|--------|-------|
| `fromEvent(target, type[, options])` | Latest event. `undefined` until the first one, so set `initialValue`. |
| `fromEvent(target, type, { read, ... })` | `read(target)` now and after every event. Typed without `undefined`; `initialValue` is not allowed. |
| `fromInterval(ms[, options])` | Tick count `0, 1, 2, ...` every `ms`; set `initialValue` for the wait before tick 0. |
| `fromTimeout(ms[, options])` | One-shot flag: `false`, then `true` after `ms`. Typed without `undefined`. |
| `fromMediaQuery(query[, options])` | `matches`, live. Typed without `undefined`. |

```ts
const width = fromEvent(window, 'resize', { read: w => w.innerWidth });
const lastClick = fromEvent<MouseEvent, null>(button, 'click', { initialValue: null });
const dark = fromMediaQuery('(prefers-color-scheme: dark)');
```

- `fromInterval` and `fromTimeout` also have `refresh()`: the timeout resets to `false` and restarts, the interval restarts its count from 0 (the old value stays until the next tick).
- Same call rules as `toSignal`: create once, never in a reactive context, `dispose()` or `onCleanup` removes the listener or timer.
- None completes or errors.
- `options.listener` is `AddEventListenerOptions`; the same object is used to remove the listener.
- `fromMediaQuery` calls `matchMedia` at creation, so it is not safe at module scope under SSR.
- Raw `Subscribable` factories (`eventSource`, `eventStateSource` in [`from-event.ts`](./from-event.ts)) are internal; feed them to `toSignal` if needed.

## Files

| File | Role |
|------|------|
| [`from-event.ts`](./from-event.ts) | `fromEvent` and its raw sources |
| [`from-interval.ts`](./from-interval.ts), [`from-timeout.ts`](./from-timeout.ts) | Timers |
| [`from-media-query.ts`](./from-media-query.ts) | Media query |
| [`index.ts`](./index.ts) | Exports |
