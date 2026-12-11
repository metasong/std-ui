# `@query()` / `@queryAll()` / `@queryAsync()` — querying rendered DOM from a field

Three read-only field decorators, in `@std-ui/ext`, for `UIElement` (`@std-ui/core`) subclasses.
Each turns a field into a live `querySelector`/
`querySelectorAll` lookup against **`this.renderRoot`** — the host element for light-DOM components
(default), or `shadowRoot` when the subclass sets `static shadowRootOptions`.

- **`@query(selector, cache?)`** — resolves to `this.renderRoot.querySelector(selector)`, re-run on
  every read by default, or resolved once and cached if `cache: true`.
- **`@queryAll(selector)`** — resolves to `this.renderRoot.querySelectorAll(selector)`, always a
  fresh, live-at-read-time `NodeList`.
- **`@queryAsync(selector)`** — resolves to a `Promise` of `this.renderRoot.querySelector(selector)`
  that waits for `this.updateComplete` (see [`ui-element.ts`](../../../../../core/src/element/ui-element.ts)) first, so it reflects DOM produced
  by a render/effect that's still pending at the time it's read.

```ts
import { t, tag, UIElement } from '@std-ui/core';
import { query, queryAll, queryAsync, store } from '@std-ui/ext';

@tag('todo-list')
class TodoList extends UIElement {
	readonly items = store(['Buy milk', 'Walk dog']);

	@query('.title') title!: HTMLElement | null; // re-queried every read
	@query('form', true) form!: HTMLFormElement | null; // resolved once, then cached
	@queryAll('li') rows!: NodeListOf<HTMLLIElement>;
	@queryAsync('.new-row') newRow!: Promise<HTMLElement | null>; // waits for a pending render

	protected override template() {
		return t`
			<h2 class="title">To-dos</h2>
			<form><input /></form>
			<ul>${this.items.get({ depth: 'all' }).map(item => t`<li>${item}</li>`)}</ul>
		`;
	}
}
```

## Querying somewhere else (`root`)

By default the decorators search `this.renderRoot`. Pass `{ root }` to search another place: a function `(host) => ParentNode | null | undefined`, evaluated at every read, so a root that is created or replaced later still works (`null` means nothing is found).

```ts
@query('.top-bar', false, { root: () => document }) bar!: HTMLElement | null;
@query('h1', false, { root: (h) => (h as Page).preview }) title!: HTMLElement | null;
@queryAll('li', { root: () => document.body }) items!: NodeListOf<HTMLLIElement>;
@queryAsync('.x', { root: () => document }) x!: Promise<HTMLElement | null>;
```

Signatures: `query(selector, cache?, options?)`, `queryAll(selector, options?)`, `queryAsync(selector, options?)`; the decorator-free functions take `options` last.

For implementation details, see [`design.md`](./design.md).

## Light DOM vs shadow (`renderRoot`)

By default, `UIElement` renders `template()` into the custom element itself (light DOM). Set
**`static shadowRootOptions`** on the subclass to render into a shadow root instead:

```ts
@tag('encapsulated-chip')
class EncapsulatedChip extends UIElement {
	static override shadowRootOptions = { mode: 'open' } as const;

	@query('button') btn!: HTMLButtonElement | null;

	protected override template() {
		return t`<button type="button">inside shadow</button>`;
	}
}
```

All three query decorators always search **`this.renderRoot`**, so the same `@query('button')`
field works in either mode without branching. Code that uses **`this.querySelector`** directly (for
example imperative patches in `firstUpdated()`) must query **`this.renderRoot`** when the component
uses a shadow root — otherwise it will not see nodes created by `template()`.

Override **`createRenderRoot()`** on `UIElement` when you need custom `attachShadow` options beyond
what `shadowRootOptions` provides. The render root is created once, before `connect()` runs on first
connect.

See [`ui-element.ts`](../../../../../core/src/element/ui-element.ts) (`shadowRootOptions`, `renderRoot`,
`createRenderRoot`) and the demo [`demo/pages/tour/sections/shadow-section.ts`](../../../../../demo/pages/tour/sections/shadow-section.ts).

## Requirements

- **Plain field only** - no `accessor` support (like `@attribute()`). There's no
  per-instance value to back; every read just runs a fresh DOM query (or returns a cache), so an
  `accessor`'s `get`/`set`/`init` triple would be pure overhead. `@${name}() can only decorate a
  plain class field` is thrown otherwise.
- **Give the field a type annotation, not an initializer**: `title!: HTMLElement | null;`, not
  `title: HTMLElement | null = null;` - any value you assign is overwritten the moment the
  decorator's accessor is installed anyway. This only works because `tsconfig.json` sets
  `useDefineForClassFields: true` - see [`design.md`](./design.md#why-no-initializer-is-needed) for
  why that matters.
- **Read-only**: there's no setter. Assigning to a `@query()`/`@queryAll()`/`@queryAsync()` field
  throws (per `Object.defineProperty`'s default `set` of "none", in strict mode).
- Works at any point after the field is constructed - `connect()`, `template()`, event handlers,
  from outside the element entirely (`el.title`) - it doesn't require the element to be connected;
  it just runs whatever `querySelector`/`querySelectorAll` would return right now.

## `@query(selector, cache)`

```ts
@query('#input') input!: HTMLInputElement | null;
@query('.title', true) title!: HTMLElement | null; // resolved once, then cached
```

- `null` if nothing currently matches `selector` - same as `querySelector` itself.
- Without `cache` (the default `false`), every read re-runs the query - safe for a node that may
  be replaced (e.g. by a conditional `template()` branch), at the cost of a query per read.
- With `cache: true`, the *first* read's result is kept forever - cheaper for a node that's known
  to never be replaced (e.g. a static piece of markup written once in `connect()`), but a stale
  reference if the matched node is later removed/replaced.

## `@queryAll(selector)`

```ts
@queryAll('li') rows!: NodeListOf<HTMLLIElement>;
```

Always a fresh `querySelectorAll(selector)` result - no caching option's
`@queryAll()`. A `NodeList` is already a cheap live-ish snapshot; re-querying is the only way to
see additions/removals after the one you first read.

## `@queryAsync(selector)`

### Example

```ts
class LazyPanel extends UIElement {
  show = state(false);

  @query('.lazy') lazySync!: HTMLElement | null;
  @queryAsync('.lazy') lazy!: Promise<HTMLElement | null>;

  template() {
    return html`${this.show.get() ? html`<em class="lazy">loaded</em>` : null}`;
  }
}

const el = document.createElement('lazy-panel') as LazyPanel;
document.body.append(el);

el.show.set(true);
console.log(el.lazySync);       // null  - render not applied yet
console.log(await el.lazy);     // <em class="lazy">loaded</em>
console.log(el.lazySync);       // <em class="lazy">loaded</em> - DOM has caught up
```

```
sync code                         microtask queue                DOM
─────────────────────────────────────────────────────────────────────────────
el.show.set(true)   ──► scheduleFlush()  (render queued)          (no .lazy)
el.lazySync         ──► querySelector now ──► null                 (no .lazy)
el.lazy             ──► await updateComplete ─┐
                                              ▼
                        flush: template() re-runs ───────────────► <em.lazy>
                        updateComplete resolves
                        querySelector ──► <em.lazy>  ◄── promise resolves
```

### Why `@queryAsync()` exists

`UIElement` re-renders when signals change, but those re-runs are **microtask-batched** (see
[`scheduler.ts`](../../../../../core/src/reactive/effect/scheduler.ts) — `scheduleFlush()` queues one microtask per burst of synchronous
writes). A store `.set()` (or any signal write) takes effect immediately in memory; the DOM
only catches up after that pending flush runs.

`@query()` always calls `renderRoot.querySelector` at read time against whatever DOM exists **right now**. That
is correct when markup is already stable, or when you read long after the render has applied. It
fails in the common pattern “flip a signal, then immediately need a node that only appears because
of that flip” — especially conditional branches in `template()`:

```ts
el.show.set(true);
el.lazySync; // @query('.lazy') — still null; template() has not re-run yet
```

`@queryAsync()` returns a `Promise` that waits for `this.updateComplete` on `UIElement`
first — “every render/effect re-run that was already scheduled when I read this field has applied to
the DOM” — and only then runs `renderRoot.querySelector`:

```ts
el.show.set(true);
await el.lazy; // @queryAsync('.lazy') — sees `<em class="lazy">` after the pending render
```

| Situation | Use |
|---|---|
| Node is stable, or you read after the DOM has caught up | `@query()` / `@queryAll()` |
| You just wrote a signal and need a node that exists only after the next render | `@queryAsync()` + `await` |

Every read returns a *new* `Promise` (re-running the query once `updateComplete` resolves again) —
there's no caching option, since the whole point is to reflect whatever render is pending at read
time. How `updateComplete` aligns with the effect flush (one microtask hop, then waiting for the effect queue to go idle) is documented in
[`design.md`](./design.md#queryasync-and-uielementupdatecomplete).

## Related reading

- [`./design.md`](./design.md) — why these need no initializer, and why they're plain-field-only.
- [core `decorators/design.md`](../../../../../core/src/element/decorators/design.md) — `@attribute()` shared
  field mechanics, which this folder's `addInitializer` technique borrows.
- [`ui-element.ts`](../../../../../core/src/element/ui-element.ts) — `UIElement.updateComplete`, which `@queryAsync()`
  waits on.
- [`./query.test.ts`](./query.test.ts) — behavior tests.
