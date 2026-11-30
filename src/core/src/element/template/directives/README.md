# Built-in directives

Index of built-in template directives. Each folder has its own README (and usually `design.md`).

| Directive | Docs |
|---|---|
| `classMap` | [`class-map/README.md`](./class-map/README.md) · [design](./class-map/design.md) |
| `styleMap` | [`style-map/README.md`](./style-map/README.md) · [design](./style-map/design.md) |
| `html` | [`html/`](./html/) |
| `ref` | [`ref/README.md`](./ref/README.md) |
| `mapByKey` | [`map-by-key/README.md`](./map-by-key/README.md) · [design](./map-by-key/design.md) |
| `bind` | [`bind/README.md`](./bind/README.md) · [design](./bind/design.md) |
| `virtualize` | [`virtualize/README.md`](./virtualize/README.md) · [design](./virtualize/design.md) |
| `cache` | [`cache/README.md`](./cache/README.md) · [design](./cache/design.md) |
| `ifElse`, `switchCase`, `match` | [`structure/README.md`](./structure/README.md) · [`ifElse`](./structure/if-else/README.md) · [`switchCase`](./structure/switch-case/README.md) · [`match`](./structure/match/README.md) |

Shared protocol: [`./directive.ts`](./directive.ts). How to write a custom directive:
[`../tag-funcs/html/html.md`](../tag-funcs/html/html.md#directives).

**No `for` directive** — use JS (`map`) and [`mapByKey`](./map-by-key/README.md) where keys matter. Conditionals are
`ifElse` / `switchCase` / `match` because they can follow a signal; a plain `? :` still works otherwise:
[`why-structure-directives.md`](./structure/why-structure-directives.md).

**No async pipe or async directive** — bridge Promises and observable-like sources with
[`toSignal`](../../../../../ext/src/reactive/to-signal/README.md) / [`toSignalFrom`](../../../../../ext/src/reactive/to-signal/README.md#reactive-sources-tosignalfromfactory-options), then bind signals in templates:
[`why-not-async-directives-or-pipes.md`](./why-not-async-directives-or-pipes.md).
