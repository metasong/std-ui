# `slot` - internal design

Light-DOM slot projection. Usage: [`README.md`](./README.md).

## Layout

| File | Owns |
|---|---|
| [`slot-content.ts`](../../../decorators/query-slotted/slot-content.ts) | Internal content store: `snapshotLightChildren(host)`, `isSnapshotted(host)`, `getSlotContent(host, name)` (two `WeakMap`s keyed by host), and the `slotSnapshotHooks` class hook. Not exported from the package. |
| [`slotted.decorator.ts`](../../../decorators/query-slotted/slotted.decorator.ts) | `@slotted()`: adds `slotSnapshotHooks` to the class. |
| [`index.ts`](./index.ts) | `SlotDirective`, `SlotRenderer`, `export const slot = directive(SlotDirective)`. |
| [`dev/warn-slot.ts`](./dev/warn-slot.ts) | DEV asserts: light DOM only, and the host was captured. |
| [`slot.test.ts`](./slot.test.ts) | Projection, fallback, re-render stability, `@slotted()` in a `UIElement`, the missing-`@slotted()` error. |
| [`query-slotted.decorator.ts`](../../../decorators/query-slotted/query-slotted.decorator.ts) | Reads `getSlotContent` in light DOM; also adds `slotSnapshotHooks`. |

`ChildPart` has no knowledge of `slot`; the directive hands it a renderer via `renderWith()`, same pattern as
[`../cache/`](../cache/design.md).

## The problem

A light-DOM component renders into its own host, so a parent's children
(`<x-card><h1 slot="title">..</h1></x-card>`) share a container with rendered output, and nothing marks which
nodes are which. Native `<slot>` solves this with a shadow boundary; light DOM needs the original children recorded
before rendering mixes things up.

## Capture: snapshot, then group lazily

1. `slotSnapshotHooks.beforeConnect` (added by `@slotted()` or `@querySlotted`) runs before `connect()` and the first
   `template()`. If the render root is the host, it calls `snapshotLightChildren(host)`, which stores
   `Array.from(host.childNodes)` in `snapshots` (an empty array for a host without children, so "captured" is known).
   No DOM mutation. Classes that do not opt in capture nothing and hold no references to their old children.
2. `getSlotContent(host, name)` builds `grouped` (`Map<slotName, Node[]>`) on first call from the snapshot, keyed by the
   node's `slot` attribute (`''` for no attribute and for text/comment nodes), then caches it.
3. The snapshot is taken once (`snapshots.has(host)` guard), so reconnects and later renders never re-capture rendered
   output as if it were parent content.

The snapshot holds strong references to the nodes for the host's lifetime (WeakMap value), which is intended: the nodes
are moved around the host and must stay reachable even while a slot is disposed.

## Why an opt-in (`@slotted()`) and not automatic

Capture must happen before the host's first render clears it, and the directive only meets its host during that
render, so `slot()` cannot capture for itself: a late capture either finds nothing (the children are gone) or records
the template's own nodes as parent content. The options were:

- Capture in `UIElement` for every light-DOM element with a `template()`: no opt-in, but every component that never
  uses slots keeps references to the children its first render discarded.
- A static hook on directive classes that `render()` calls for the values of a container's first render, before
  clearing it: automatic, but a new template-engine extension point plus a value scan, and it misses slots that only
  appear later (a conditional branch, a `map` row), so an opt-in would still be needed for those.
- A class-level opt-in through the existing class hooks: one mechanism, correct for every slot position, and it reads
  like shadow DOM's own class-level declaration (`static shadowRootOptions`). Chosen; the DEV assert in `slot()` turns
  a forgotten `@slotted()` into an error that names the fix.

## Commit: move once, stay put

`SlotRenderer` (one per binding position):

- First `update()`: `getSlotContent(host, name)` then `anchor.before(node)` for each node. Moves them out of wherever
  they are (initially the host, or a previous position).
- Later `update()` with the same name: nothing to do for projected nodes (idempotent), so parent content is never
  re-created or diffed. A different name returns `false`, so `ChildPart` disposes and replaces the renderer.
- Fallback: when the slot has no nodes and a `fallback` template is given, a nested `TemplateRenderer` renders it
  before its own comment anchor (`#fallbackAnchor`), and diffs it on re-render like any template. If the template's
  `strings` change, it is replaced.
- `disconnect()` forwards to the fallback renderer only; projected nodes belong to the parent, which owns their
  lifecycle.
- `dispose()` removes the projected nodes from the DOM (they stay in `grouped`, so recreating the slot re-inserts them)
  and removes the fallback and its anchor.

## Why not a factory-level `<slot>` element

Building `<slot name="x">` in `factory.ts`/`builder.ts` would give nicer syntax but conflicts with native `<slot>` in
shadow-DOM components using the same template engine. A directive keeps the two cases explicit and needs no compiler-level support
change.

## Known limits

- Snapshot at connect: children appended later, or not yet parsed when the element upgrades, are not seen. A
  `MutationObserver` that routes later children to their slot is the natural extension; not implemented.
- A parent's child binding directly inside the host (`<x-card>${cond ? t`<h1 slot="title">` : null}</x-card>`) is
  filled after the host connected (the parent's `render()` appends its fragment, upgrading the host, before
  `updateParts`). Only the marker comment is captured, into the default slot, so the content renders there.
- No `slotchange` event.
- Using the same slot name at two positions moves the nodes to the later one (a node can only be in one place; native
  slots behave the same way - a slot name is assigned to the first matching `<slot>` only).
- Custom-element children are reparented when moved, so their `disconnectedCallback`/`connectedCallback` fire once
  during projection.
