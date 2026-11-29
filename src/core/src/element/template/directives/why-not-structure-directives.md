# Why not `if`, `for`, or `switch` directives?

Some template libraries ship **structure directives** — helpers that decide *what* markup exists
(`if` / `when`, `repeat` / `for`, `choose` / `switch`). std-ui does **not** add built-ins for those
shapes. Composition stays ordinary JavaScript inside `` t`...` ``, plus the small directive set in
this folder (`classMap`, `styleMap`, `mapByKey`, `html`, `bind`, `virtualize`, …).

That is intentional: conditionals and iteration are already first-class in TypeScript, they stay
readable in templates, and you avoid learning a parallel “template control flow” API. When you need
keyed list reconciliation, use **`mapByKey`**; otherwise **`Array#map`** (or any iterable you build)
is enough.

For how child bindings treat `null` / `false` / `undefined`, nested `` t`...` ``, and list diffing, see
[`../tag-funcs/html/html.md`](../tag-funcs/html/html.md#logic-conditionals-and-lists).

`@store()` / `@attribute()` fields are their backing stores: read with `this.field.get()` inside
`template()` (so the render effect tracks changes), write with `this.field.set(...)` or
`.update(...)` in handlers — see [`../../decorators/README.md`](../../decorators/README.md).

## `if` / `else`

**Why not:** A dedicated `if` directive would mostly wrap a ternary or an `if` in `template()`. The
engine already treats falsy child values as empty, and boolean attributes use `?attr`. No extra
protocol is needed for the common cases.

**Use instead** — one `template()` return; branches are nested `` t`...` `` literals in `${...}`.

**If only** (no else) — ternary with `null` when the condition is false; only `null`, `undefined` and `false` render nothing:

```ts
${this.showBanner.get() ? t`<p class="banner">Sale on now</p>` : null}
```

`&&` works too, but `0` and `NaN` are rendered as text (`''` as an empty text node). Coerce with `!!` when the
condition can be a number or string:

```ts
${!!this.count.get() && t`<p>${this.count.get()} items</p>`}  // count = 0 -> false -> nothing
${this.count.get() && t`<p>...</p>`}                          // count = 0 -> shows "0"
```

**If / else** — same pattern, swap `null` for another `` t`...` ``:

```ts
import { tag, t, UIElement, store } from '@std-ui/core';

@tag('demo-greeting')
class DemoGreeting extends UIElement {
  @store() loggedIn = false;
  @store() name = 'Ada';

  protected override template() {
    return t`
      <section>
        ${this.loggedIn.get() ? t`<p>Welcome, ${this.name.get()}</p>` : null}
        ${this.loggedIn.get()
          ? t`<p class="ok">You are signed in.</p>`
          : t`<p class="hint">Please sign in.</p>`}
        <p ?hidden=${!this.loggedIn.get()}>Account settings and extra details live here.</p>
      </section>
    `;
  }
}
```

**If / else if / else** — chain `? :` with each condition on its own line; align `?` and `:` so
nesting reads like `if` / `else if` / `else`:

```ts
import { tag, t, UIElement, store } from '@std-ui/core';

type Role = 'admin' | 'member' | 'guest';

@tag('demo-role-banner')
class DemoRoleBanner extends UIElement {
  @store() role: Role = 'guest';

  protected override template() {
    return t`
      <section class="role-banner">
        ${this.role.get() === 'admin'
          ? t`<p class="banner admin">Full admin console</p>`
          : this.role.get() === 'member'
            ? t`<p class="banner member">Member dashboard</p>`
            : t`<p class="banner guest">Sign up to get access</p>`}
      </section>
    `;
  }
}
```

Prefer conditional *values* in the same outer `` t`...` `` when you care about in-place updates
(e.g. `?hidden`); use nested templates in `${...}` when the markup shape per branch should change.

## `for` (lists / repetition)

**Why not:** Lists are just child content: map an array to template results, or pass an array
directly. A `for` directive would duplicate `Array#map` with worse ergonomics in TypeScript. The
only list problem std-ui solves separately is **identity**: positional children vs keyed reconcile.

**Use instead** — row markup stays inline in the main template; only `.map` / `mapByKey` callbacks
wrap each row’s `` t`...` ``:

```ts
import { tag, t, UIElement, store, mapByKey } from '@std-ui/core';

type Todo = { id: number; text: string; done: boolean };

@tag('demo-todo-list')
class DemoTodoList extends UIElement {
  @store() todos: Todo[] = [
    { id: 1, text: 'Learn std-ui', done: true },
    { id: 2, text: 'Ship a feature', done: false },
  ];

  protected override template() {
    // Fixed order, append/remove at the end — positional list diff is enough
    return t`
      <ul class="positional">
        ${this.todos.deep().map((todo) => t`
          <li>
            <input type="checkbox" .checked=${todo.done} />
            ${todo.text}
          </li>
        `)}
      </ul>
    `;
  }
}

@tag('demo-sortable-todos')
class DemoSortableTodos extends UIElement {
  @store() todos: Todo[] = [
    { id: 1, text: 'Alpha', done: false },
    { id: 2, text: 'Beta', done: false },
  ];

  protected override template() {
    // Reorder or splice — keyed rows keep controls on the right item
    return t`
      <ul class="keyed">
        ${mapByKey(
          this.todos.deep(),
          (todo) => todo.id,
          (todo) => t`
            <li data-id=${todo.id}>
              <input type="checkbox" .checked=${todo.done} />
              ${todo.text}
            </li>
          `,
        )}
      </ul>
    `;
  }
}
```

See [`map-by-key/README.md`](./map-by-key/README.md) for when index-based lists mis-attach DOM/state
after sort or splice.

## `switch` (multi-way choice)

**Why not:** Multi-branch UI state is a `switch` in application code, a lookup table, or a small
ternary chain in `${...}`. A `choose` directive would not add reconciliation benefits; it would only
hide standard TypeScript control flow.

**Use instead** — express every case inside the main `` t`...` `` (nested ternaries or inline
`` t`...` `` per case):

```ts
import { tag, t, UIElement, store } from '@std-ui/core';

type LoadState = 'idle' | 'loading' | 'error';
type Tab = 'home' | 'settings';

@tag('demo-status-panel')
class DemoStatusPanel extends UIElement {
  @store() loadState: LoadState = 'idle';
  @store() errorMessage = '';

  protected override template() {
    return t`
      <header>
        ${this.loadState.get() === 'loading'
          ? t`<p class="loading">Working…</p>`
          : this.loadState.get() === 'error'
            ? t`<p class="err">${this.errorMessage.get()}</p>`
            : null}
      </header>
    `;
  }
}
```

When each case is a different inner `` t`...` `` literal, changing `tab.get()` / `loadState.get()` (via
`.set` on the field store) swaps the mounted subtree (same rules as `if` / `else` above).

A `switch` **statement** cannot appear inside `${...}` (it is a statement, not an expression), but
you can use it in a helper method or before the `return`, then interpolate the result:

```ts
@tag('demo-tab-body')
class DemoTabBody extends UIElement {
  @store() tab: Tab = 'home';

  private renderBody() {
    switch (this.tab.get()) {
      case 'home':
        return t`<section><h2>Home</h2></section>`;
      case 'settings':
        return t`<section><h2>Settings</h2></section>`;
      default:
        return null;
    }
  }

  protected override template() {
    return t`<main>${this.renderBody()}</main>`;
  }
}
```

A lookup table (`Record<Tab, () => TemplateResult>`) works the same way: `${views[this.tab.get()]()}`.

## What we add instead of structure directives

| Concern | Built-in | Plain JS alternative |
|---|---|---|
| Conditional children | — | `? :`, `?hidden`, falsy child values |
| List rendering | — (positional) | `items.map(() => t\`...\`)` |
| Stable list rows | `mapByKey` | — |
| Class / style objects | `classMap`, `styleMap` | manual strings (worse updates) |
| Trusted HTML fragment | `html` | — |
| Two-way form binding | `bind` | manual listeners + properties |

If you need custom control flow with state across renders, implement a **child directive** via
[`./directive.ts`](./directive.ts) and [`../tag-funcs/html/html.md`](../tag-funcs/html/html.md#directives) — not a fork of `if`
/ `for` syntax inside the template literal.
