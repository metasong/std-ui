# `toSignal()` — async streams into signals

Bridge **Observable-like** sources (`subscribe`) and **Promises** into a read-only signal you can use in `computed()`, `template()`, and `UIElement` state — modeled on [Angular’s `toSignal`](https://angular.dev/api/core/rxjs-interop/toSignal), without RxJS or Angular DI.

Design notes: [`design.md`](./design.md).

```ts
import { toSignal, t, tag, UIElement } from '@std-ui/core';
import { interval } from 'rxjs'; // app dependency; std-ui does not bundle RxJS

@tag('live-ticker')
class LiveTicker extends UIElement {
	private readonly counter = toSignal(interval(1000), { initialValue: 0 });

	protected override template() {
		return t`<span>${this.counter.get()}</span>`;
	}
}
```

## API

### `toSignal(source[, options])`

| `source` | Behavior |
|----------|----------|
| `Subscribable<T>` | Subscribes immediately; signal tracks the **latest** `next` value. |
| `PromiseLike<T>` | One shot: value after it resolves; rejection is surfaced as an error. |
| `[Symbol.observable]()` / `'@@observable'()` | Unwrapped to a `Subscribable` (RxJS interop objects). |

Returns `ToSignal<V>`: a **`computed`** (callable read + `.peek()`) with `.check` (non-throwing status) and `.dispose()`.

### Options

| Option | Role |
|--------|------|
| `initialValue` | Value before the first emission. Without it, reads return `undefined` until then. |
| `equals` | Custom equality for consecutive values (default `Object.is`). |
| other `SignalOptions` | `ToSignalOptions` extends core `SignalOptions<T>`; the remaining fields (`watched` / `unwatched` hooks) are forwarded to the internal cell, so their `this` is that cell. |
| `onCleanup` | Registers `dispose()` — e.g. pass `UIElement`’s `effect(onCleanup => ...)`. |

### `dispose()`

Unsubscribes from observable sources, or **ignores** a pending promise result. The **last** successful value is kept (nothing is written to a “completed” sentinel — signals do not complete).

### Errors

Errors are terminal: the subscription is released after `error` (and after `complete`). If the source calls `error`, **reading** the signal **throws** that value (same idea as Angular). The error is cached until a dependency changes, and the source never emits again, so every later read throws the same error. Handle with `try/catch` in imperative code, or guard in templates.

To branch without `try/catch`, read `sig.check`, the same path a checked store node uses:

- **`check.errors`**: `Computed<ValidationError[]>`, same signature as `check.errors`. `[]` while fine; after a failure one `customError` whose `message` is the error's message and whose `cause` is the original thrown value (any value, including `undefined`).
- **`check.pending`** and **`check.valid`**: `Computed<boolean>`, true until the first value, error, completion or `dispose()` (`valid` is no errors and not pending). For `toSignal(params, source)` it is true again while a new source waits for its first value.

```ts
const user = toSignal(fetch$);
${user.check.pending.get() ? t`loading` : user.check.errors.get().length ? t`failed` : t`${user.get()}`}
```

A custom leaf signal can opt in by exposing `check.errors` and `check.pending` (each with `get()`); `valid` is optional. `.with(check)` upgrades that `check` in place (validators added, the source merged into `errors` / `pending` / `valid`), so `sig.check.errors` reads alike before and after. A reference taken before `.with(check)` stays source-only. A failed source is reported as a validation error instead of throwing, and a loading one counts as pending, so `valid` is false until it loads. See [`check` design](../features/check/design.md#failed-and-loading-sources).

## RxJS and other libraries

std-ui ships only minimal types: [`Subscribable`](./types.ts), `PartialObserver`, `Unsubscribable`. RxJS `Observable` matches `Subscribable` structurally — no cast required. Your app adds `rxjs` as its own dependency.

## Lifetime

Call **`toSignal` once** per source (field initializer, module scope, or `connect()`). Calling it inside `template()`, `computed()`, or `effect()` **throws** (`assertNotInReactiveContext`), because each call would start another subscription.

**With `UIElement`:**

```ts
protected override connect(): void {
	this.effect(onCleanup => {
		// `effect` bodies are tracked, so wrap in `subtle.untrack` or `toSignal` throws.
		subtle.untrack(() => {
			this.user = toSignal(fetch('/me').then(r => r.json()), {
				initialValue: null,
				onCleanup,
			});
		});
	});
}
```

Passing `onCleanup` ties disposal to the same rules as other component `effect()`s (auto-dispose on disconnect).

## Signal-dependent sources: `toSignal(params, source[, options])`

Use it when the source depends on signals. `params` is tracked; when a signal it reads changes, the previous subscription is disposed and `source` runs again with the new params. `source(params, { abortSignal })` is **not** tracked, so it may be `async` and `await` freely.

```ts
const user = toSignal(
	() => this.id.get(),
	(id, { abortSignal }) => fetch(`/users/${id}`, { signal: abortSignal }).then(r => r.json()),
	{ initialValue: null },
);
```

- Read every signal in `params`. Signals read inside `source` are never tracked, not even before its first `await`.
- `abortSignal` aborts when params change or on `dispose()`.
- `params` returning `null`/`undefined` means "no source right now".
- The last good value is kept while the new source is pending; a previous error is cleared on re-run.
- If `params` or `source` throws, reads throw that error until the next re-run.
- Same options and return type as `toSignal(source)`; `dispose()` stops the effect and the current subscription.
- Like `toSignal(source)`, it throws inside a reactive context (create it once).

## DOM events: `fromEvent` / `fromEventState`

`EventTarget` has no `subscribe`, so wrap it in one of these `Subscribable` helpers and pass the result to `toSignal`.

| Helper | Emits |
|--------|-------|
| `fromEvent(target, type[, listenerOptions])` | Each event. Nothing until the first one, so set `initialValue`. |
| `fromEventState(target, type, read[, listenerOptions])` | `read()` on subscribe and after every event. Use it for state that changes with an event. |

```ts
const width = toSignal(fromEventState(window, 'resize', () => innerWidth));
const lastClick = toSignal(fromEvent<MouseEvent>(button, 'click'), { initialValue: null });
```

- Neither completes or errors; only `dispose()` (or `onCleanup`) removes the listener.
- `listenerOptions` is `AddEventListenerOptions`; the same object is used to remove the listener.

## Files

| File | Role |
|------|------|
| [`types.ts`](./types.ts) | Public types |
| [`subscribable.ts`](./subscribable.ts) | Promise / `Symbol.observable` normalization |
| [`to-signal.ts`](./to-signal.ts) | `toSignal()` implementation |
| [`from-event.ts`](./from-event.ts) | `fromEvent` / `fromEventState` DOM event sources |
| [`index.ts`](./index.ts) | Package exports |
