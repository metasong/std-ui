# Built-in directives

Index of built-in template directives. Each folder has its own README (and usually `design.md`).

| Directive | Docs |
|---|---|
| `classMap` | [`class-map/README.md`](./class-map/README.md) · [design](./class-map/design.md) |
| `styleMap` | [`style-map/README.md`](./style-map/README.md) · [design](./style-map/design.md) |
| `html` | [`html/`](./html/) |
| `ref` | [`ref/README.md`](./ref/README.md) |
| `bind` | [`bind/README.md`](./bind/README.md) · [design](./bind/design.md) |
| `virtualizer` (ext) | [`README.md`](../../../../../ext/src/element/template/directives/structure/virtualize/README.md) · [design](../../../../../ext/src/element/template/directives/structure/virtualize/design.md) |
| `cache` | [`cache/README.md`](./cache/README.md) · [design](./cache/design.md) |
| `ifElse`, `switchCase`, `match`, `map` | [`structure/README.md`](./structure/README.md) · [`ifElse`](./structure/if-else/README.md) · [`switchCase`](./structure/switch-case/README.md) · [`match`](./structure/match/README.md) · [`map`](./structure/map/README.md) |

Shared protocol: [`./directive.ts`](./directive.ts). How to write a custom directive:
[`../tag-funcs/html/html.md`](../tag-funcs/html/html.md#directives). Letting a directive take signals as arguments
(`classMap`, `styleMap` and `unsafeHtml` do): [`signal-args.md`](./signal-args.md).

**No `for` directive** — use [`map`](./structure/map/README.md) for a list that follows a signal, or plain JS `.map` for a static one. Conditionals are
`ifElse` / `switchCase` / `match` because they can follow a signal; a plain `? :` still works otherwise:
[`why-structure-directives.md`](./structure/why-structure-directives.md).

**No async pipe or async directive** — bridge Promises and observable-like sources with
[`toSignal`](../../../../../ext/src/reactive/to-signal/README.md) / [`toSignalFrom`](../../../../../ext/src/reactive/to-signal/README.md#reactive-sources-tosignalfromfactory-options), then bind signals in templates:
[`why-not-async-directives-or-pipes.md`](./why-not-async-directives-or-pipes.md).
