# Signal arguments for directives

Two base classes, chosen where the directive is declared:

| Extend | `update()` receives | Use for |
| --- | --- | --- |
| `Directive` | the arguments exactly as given, signals included | directives that want the signal itself: `map`, `virtualize`, `ifElse`, `ref` |
| `ResolvingDirective` | plain values: signals replaced by their current value | directives that compute from values: `classMap`, `styleMap`, `unsafeHtml` |

```ts
class ClassMapDirective extends ResolvingDirective {
	update(part: AttributePartInfo, classes: Record<string, unknown> | readonly string[]) { /* diff classList */ return noChange; }
}
export const classMap = directive(ClassMapDirective);

classMap({ active: this.isActive })   // signal inside a record
classMap(['btn', this.kind])          // signal inside an array
classMap(this.classes)                // signal holding the record or array
unsafeHtml(this.markup)               // signal holding the string
myDirective(this.title, raw(this.source))   // title resolved, source arrives as the signal itself
```

To receive the signal itself from a `ResolvingDirective`, wrap it in [`raw()`](../parts/raw-value.ts), as in a `.prop` binding.

## Rules

- A signal is resolved if it is an argument, or a direct entry of a **plain** record or array argument. Deeper nesting, class
  instances (templates, nodes) and functions are values, not containers.
- `raw(x)` as an argument, or as an entry of a plain record or array, is replaced by `x` and `x` is not followed, even when `x` is a signal.
  It works the same whether or not another argument holds a signal.
- `update()` runs once per render as it always did, and again whenever a followed signal changes. The host template does not re-render.
- Types come from `update()`: `directive(ReactiveClass)` returns a function taking [`ReactiveArgs`](./signal-args.ts), each parameter
  `Reactive<T>` = `T | ReadableSignal<T> | one level of signals inside T | RawValue`. `directive(PlainClass)` takes exactly what `update()` declares.
- A `store()` node counts as a signal and is read with `deep(levels)`, where `levels` is the directive's `static levels`
  (default `Infinity`: a write anywhere inside re-runs `update()`). A directive that reads only a record of leaves sets
  `static override readonly levels = 1`, as `classMap` and `styleMap` do, so a write nested below a member does not re-run it.
  See the store [README](../../../../../../ext/src/reactive/store/README.md) for what each level covers. A store built with
  `depth: 'shallow'` or `'value'` narrows it further.
- Following stops when a render passes only plain arguments, when the directive at the position is replaced, and on disconnect.

## Who does what

| Module | Owns |
| --- | --- |
| [`signal-args.ts`](./signal-args.ts) | Where signals and `raw()` wrappers may sit among the arguments: `Reactive` types, `hasSignalArgs()`, `argsSchema(levels)`, `unwrapRawArgs()`. Knows nothing about parts or DOM. |
| [`../parts/signal-binding.ts`](../parts/signal-binding.ts) | `SignalBinding`: subscribes to the signals a `SignalSchema` finds, rebinds only when they change, calls `apply` with the resolved input. Knows nothing about directives. |
| [`directive.ts`](./directive.ts): `ResolvingDirective`, `directive()` | The marker class with its `static levels`, and the one-time check `Ctor.prototype instanceof ResolvingDirective` that copies `levels` onto the result. |
| [`directive.ts`](./directive.ts): `DirectiveSlot` | The glue: holds the instance and a `SignalBinding` for the position, runs `update()` with resolved arguments. |
| parts: [`ChildPart`](../parts/child-part.ts), [`AttributePart`](../custom-attributes/attribute/attribute-part.ts), [`PropertyPart`](../custom-attributes/property/property-part.ts) | Pass `DirectiveSlot` an `onSignalChange` callback that commits the value `update()` returns, the same way they commit it on a render. |
| the directive | Plain `update()`. Nothing about signals beyond extending `ResolvingDirective`. |

```mermaid
flowchart LR
  R["render: part calls slot.apply(part, result)"] --> Q{"result.levels set and a signal among args?"}
  Q -- no --> U["update(part, ...args)"]
  Q -- yes --> B["SignalBinding.follow(args) with argsSchema(levels)"]
  B --> U2["update(part, ...resolved args)"]
  U --> C["part commits the return value"]
  U2 -- "during apply()" --> C
  S["signal changes"] --> B2["SignalBinding effect"] --> U3["update(part, ...resolved args)"] --> CB["slot onSignalChange(value)"] --> C
```

`follow()` applies synchronously, so `apply()` returns the value `update()` produced for this render. Later changes
come back through `onSignalChange`, which each part wires to its normal commit path.
