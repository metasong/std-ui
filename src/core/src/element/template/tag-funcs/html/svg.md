# SVG in templates

Which tag to use depends on what your markup contains.

| Your markup | Tag |
|---|---|
| A whole `<svg>...</svg>` in one template | `t` |
| Shapes (`<circle>`, `<path>`, ...) interpolated into an `<svg>` you wrote | `svg` |

```ts
import { t, svg, render } from '@std-ui/core';
```

## Whole `<svg>`: use `t`

```ts
const icon = t`<svg viewBox="0 0 10 10"><path d="M0 0L10 10" /></svg>`;
```

The parser sees `<svg>` in the same string, so everything inside gets the SVG namespace.

## Fragments inside your `<svg>`: use `svg`

```ts
const dot = (x: number) => svg`<circle r="20" cx="${x}" cy="40" />`;

render(t`<svg viewBox="0 0 240 80">${[40, 120, 200].map(dot)}</svg>`, container);
```

Why: a bare `<circle>` in `t` is parsed as HTML and becomes an `HTMLUnknownElement`. It stays that way after
moving into an `<svg>`: 0x0 size, no error. `svg` parses the fragment in SVG mode, so you get real SVG elements
that share the host's coordinates.

The host `<svg>` is still yours to write. A fragment rendered into a `<div>` has the right type but is not drawn.

## Mistakes

| Symptom | Cause | Fix |
|---|---|---|
| Shapes render nothing, no error | Fragment written with `t` | Use `svg` |
| Shapes render nothing, no error | `svg` fragment rendered with no `<svg>` ancestor | Wrap in `<svg>` |

MathML works the same way with `math`, for fragments inside a `<math>`.

See `svg.design.md` for the parser details and design reasons.
