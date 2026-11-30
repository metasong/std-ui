# Why the source of `ifElse`, `switchCase` and `match` is a signal only

Decision record. User docs: [`README.md`](./README.md#the-source-is-a-signal). Shared design: [`plan.md`](./plan.md).

**Decision:** the first argument is a `ReadableSignal`. A plain value is a type error and throws, naming the function.
A derived condition is a `computed`. A static condition uses a plain expression.

## The problem these directives solve

A plain expression reads its signal inside `template()`:

```ts
t`${this.on.get() ? t`<a></a>` : t`<b></b>`}`   // the component's render effect depends on `on`
```

Every change re-runs the whole `template()` and every `${...}` expression in it. The directive exists to avoid that:
it reads the signal in an effect of its own and patches only its slot.

The reactive shape follows from one fact: [`update()` runs inside the host's render effect](../directive.ts), and
anything read there becomes a dependency of the host. So the directive must **not** read the condition during
`update()`; it needs a source it can read later, in its own effect.

## Options considered

| # | Source | Verdict |
|---|---|---|
| A | plain value, or signal (two paths) | tried first, rejected |
| B | plain value, signal, or getter `() => T` | rejected |
| C | getter `() => T` only | rejected |
| D | signal only | **chosen** |

### A. Plain value or signal, two paths

What was implemented first. A signal got an effect and a `computed`; a plain value ran the key and the selected branch
directly inside `update()`, with no effect, copying `ChildPart`'s "parts that never see a signal pay nothing" rule
([signal-binding.ts:44](../../parts/signal-binding.ts#L44)).

Problems:

- **The same branch code had two costs.** A branch reading `count.get()` re-ran only that branch with a signal source,
  and the whole `template()` with a plain one, because the branch callback then ran inside the host's effect. Nothing
  at the call site shows which one you got.
- **A plain value is only a snapshot.** Written as `ifElse(this.on.get(), ...)`, it is read in `template()`, so it is
  exactly the expression's behavior, with a directive's extra machinery and none of its benefit.
- **It hid a mistake.** The easy slip `ifElse(this.on.get(), ...)` instead of `ifElse(this.on, ...)` worked, quietly
  losing the fine-grained update.
- **Two code paths** to test, document and keep consistent. A first test failed because of exactly this: outside a host
  effect, a plain source never updated, while a signal source did.

Making the plain path also use an effect fixes the cost difference, but not the rest: the plain source is still a
constant for the effect, so the effect only isolates branch reads, and it is re-run on every host re-render anyway.
That is a lot of machinery for a value that can only change when the host already re-runs.

### B. Plain value, signal or getter

A getter lets the directive read a derived condition inside its own effect, without the user writing a `computed`:

```ts
ifElse(() => this.a.get() && this.b.get(), ...)
```

It has precedent: Vue's `MaybeRefOrGetter`, and Solid's `<Show when={cond()}>`, where `when` is compiled to a getter.

Rejected:

- **A function value is ambiguous.** `ifElse(this.onClick, ...)` as an existence check would call the function.
  `match` takes any `T`, so a function can be a legitimate value. A signal is unambiguous.
- **It adds nothing a `computed` does not.** Internally the getter is wrapped in a `computed` anyway, so the user
  writes `computed(() => ...)` once and gets the same result, plus a name and a reusable value.
- **More API surface** to type, document and test, three ways to say one thing.

### C. Getter only

Uniform, and no ambiguity once plain values are gone, but it forces a closure for the common case. A state or store
field is already a signal, so `ifElse(this.on, ...)` is shorter than `ifElse(() => this.on.get(), ...)`, and a closure
is rebuilt on every `template()` run, which the effect then has to be retargeted for.

### D. Signal only

- **One path.** A `computed` over the key and one effect, always. Less code, one behavior, one set of tests.
- **No hidden cost.** A signal in the argument means "this slot follows it". The type says so at the call site.
- **The `.get()` mistake is caught**, by the type and by a runtime error that names the function and says what to pass
  instead ([directive.ts](./branch/directive.ts)).
- **Derived conditions are one line**: `computed(() => a.get() && b.get())`, which is a signal, so it needs no special
  case. A `computed` also skips equal values, which the directive's key `computed` relies on.
- **Static values have a better tool**: a ternary or `switch` is cheaper than a directive and says what it does.

## How Lit compares

Lit's `when(condition, trueCase, falseCase)` and `choose(value, cases, default)` take plain, eagerly evaluated values
(this is from memory; check the Lit docs). Reactivity comes from re-rendering the component, so a change re-runs the
whole `render()`. `@lit-labs/signals` follows signals bound directly in a template, but `when` has no signal or getter
form, so a fine-grained branch means wrapping a `computed` that returns the template.

std-ui's directives exist for the part Lit's do not cover, following a signal on their own, which is why plain values
add nothing here.

## Consequences

- **A static condition cannot use the directives.** Use `? :` or `switch`. This is intended, not a gap.
- **A derived condition needs a `computed`**, preferably made once, for example as a field:

  ```ts
  readonly canEdit = computed(() => this.user.get() && !this.locked.get());
  // template(): ifElse(this.canEdit, () => t`<x-editor></x-editor>`)
  ```

  A `computed` created inside `template()` also works, and is covered by a test. It is a new object on every host
  re-render, so the directive's key `computed` starts empty each time. That costs an allocation and a recompute, not
  correctness: the effect is retargeted on every host re-render regardless, and a lazy `computed` with no effect needs no
  disposal. The inline `computed` does not subscribe the host, since `template()` never calls `.get()` on it.
- **Lit code does not paste in unchanged**: `when(cond, ...)` becomes `ifElse(signalOfCond, ...)`.
- **One effect and one `computed` per directive**, even if the signal rarely changes. Not measured.
- **The effect is retargeted each time the host re-runs `template()`**, because the new callbacks may close over other
  signals; unchanged by this decision.

## Revisiting

Both widenings are backward compatible, since a non-signal currently throws:

- **Getters:** add if writing `computed(...)` for derived conditions proves a real friction, for example many one-off
  conditions in a template. Pass a function through `computed(fn)` internally, and document that a function value must
  be wrapped as `() => fn`.
- **Plain values:** only worth it if a measurement shows the plain path matters. It would restore the two-cost problem
  from option A, so it would need an explicit, documented reason.
