# `slot`

Light-DOM slots. Projects the children a parent wrote inside your component at a chosen position. Two steps, like
shadow DOM's `static shadowRootOptions` + `<slot>`: declare on the class that it takes children (`@slotted()`), then
place them in the template (`slot()`, in a child position):

```ts
import { t, slot, slotted, UIElement, tag } from '@std-ui/core';

@tag('x-card')
@slotted()
class Card extends UIElement {
	protected override template() {
		return () => t`
			<header>${slot('title')}</header>
			<main>${slot()}</main>
			<footer>${slot('footer', t`<small>default footer</small>`)}</footer>`;
	}
}
```

```html
<x-card>
	<h1 slot="title">Hello</h1>
	<p>body text</p>
</x-card>
```

- `@slotted()` captures the host's children on connect, before the first render replaces them. Without decorators,
  call `slotted()(Card)` before `defineElement()`. A class with an `@querySlotted` field is captured too.
- `slot(name?)` - children with `slot="name"` go here; no `slot` attribute means the default slot (`slot()`).
- `slot(name, fallback)` - `fallback` (a `t` template) renders only when nothing is assigned to that slot.
- In dev builds, `slot()` throws when its host was not captured (the class is missing `@slotted()`), instead of
  silently rendering nothing.
- Native `<slot>` only works in shadow DOM. With `static shadowRootOptions` set, use `<slot>` instead; `slot()` is for
  the default light-DOM mode. In dev builds, using `slot()` in a shadow-DOM component throws.
- Projected nodes are the parent's own nodes, moved (not cloned), so their state, listeners and custom-element
  identity are kept. They are inserted once and left alone on re-render.
- Text nodes (including whitespace) belong to the default slot, as in native slots.
- Only valid in child positions; attribute, property or element bindings throw.
- A slot can only be projected once per host: using the same name twice moves the nodes to the last position.

## Captured once, on connect

Unlike native slots, assignment does not follow later changes to the children:

- Children must exist when the element first connects (script-created elements, or markup already parsed when the
  element is upgraded). Children added later are not projected; in dev a late child with a `slot` attribute warns.
- A `${}` child binding written directly inside the component in a parent template
  (`<x-card>${cond ? t`<h1 slot="title">..</h1>` : null}</x-card>`) fills in after the component connected, even when
  `cond` is true from the start. Only its marker comment is captured (as default-slot content), so the `<h1>` renders
  where the default slot is, not in `title`. Put the binding inside a static element that carries the `slot` attribute
  instead: `<div slot="title">${cond ? t`<h1>..</h1>` : null}</div>`.

Reading slotted content from the component: [`@querySlotted`](../../../decorators/query-slotted/README.md)
reads the same captured content in light DOM (and the native `<slot>` in shadow DOM).

Implementation: [design.md](./design.md).
