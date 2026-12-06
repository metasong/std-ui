# @std-ui/router

Client-side router for std-ui on the **Navigation API** (required; no History fallback, no SSR). Design and mental model: [design.md](./design.md).

A navigation is a transaction: **Plan** (redirects, `beforeLeave`, guards) → **Load** (`lazy` + `load`) → **Commit** (publish signals).

## Markup

```html
<std-router base="/app">
  <a href="./users/3">User 3</a>
  <std-route path="/" element="home-page"></std-route>
  <std-route path="/users" element="users-layout">
    <std-route index element="users-list"></std-route>
    <std-route path=":id" element="user-page" id="user-route"></std-route>
  </std-route>
  <std-route path="/old" redirect="/users"></std-route>
  <std-route path="*"><template><h1>Not found</h1></template></std-route>
  <std-outlet></std-outlet>
</std-router>
```

Behaviour that is not an attribute is set as properties on the `<std-route>` element:

```ts
const user = document.getElementById('user-route') as StdRoute;
user.guard = ({ params }) => (signedIn.get() ? true : '/login'); // true | false | redirect path
user.load = async ({ params, signal }) => fetchUser(params.id, signal); // -> outlet `data`
```

Outlets set `params`, `data`, `error` and `route` on the element they render. Use `error-element` on a route for its failure page.

### Error page

When navigation fails (a throwing `lazy`/`load`/guard, a redirect loop), the outlet renders, in order of precedence:

1. the route's `error-element` / `errorElement`;
2. the router-wide `<std-router error-element="my-error">` (or `el.errorElement = 'my-error'`);
3. the built-in `<std-route-error>`: message and stack trace in development, a generic "Something went wrong" with *Try again* / *Go home* in production (details stay in the console).

A custom error element gets `error`, `params`, `data` and `route` as properties. Without a route-level `error-element`, only the deepest outlet renders the fallback (also when nothing matched but navigation failed).

```html
<std-router error-element="app-error"> ... </std-router>
```

Add `keep-alive` (or `keepAlive: true` in a config route) to keep a route's element instance when you navigate away, e.g. a list page with filter state. The element is detached (`disconnect()` runs) and re-attached on return with fresh `params`/`data`; `connect()` runs again, so guard one-time setup. The cache is per outlet and unbounded; `error-element` and `<template>` routes are not kept.

```html
<std-route path="/" element="app-home" keep-alive></std-route>
```

## Config / code

```ts
import '@std-ui/router';
import { createRouter } from '@std-ui/router';

const router = createRouter({ routes: [{ path: 'users/:id', element: 'user-page' }] });
await router.start();
router.navigate('/users/3');
router.params.get(); // { id: '3' }; also location.get(), matches.get(), status.get(), error.get(), data.get()
```

Matching: static > `:param` > `*`; an exact (ended) path beats a param or splat.

## `@routeParam` / `@searchParam`

Any element inside `<std-router>` can bind a path param or query param to a read-only, reactive field:

```ts
import { routeParam, searchParam } from '@std-ui/router';

@tag('user-page')
class UserPage extends UIElement {
  @routeParam('id') readonly userId!: string; // route `:id`; name defaults to the field name
  @searchParam('tab') readonly tab?: string;  // `?tab=...`; undefined when absent
}
```

Declare fields `readonly` so TypeScript rejects writes (a runtime check throws too). Plain string fields only (no `accessor`, needs `useDefineForClassFields`). Connecting throws without an ancestor `<std-router>`; assigning to the field throws.

## Leaving with unsaved changes

```ts
const off = router.beforeLeave(() => !dirty.get() || confirm('Discard changes?'), { unload: dirty });
// call off() on disconnect
```

`unload` also prompts on tab close / reload while the hook is registered.

## Browser support

Needs the Navigation API. `precommitHandler` is native in Chrome/Edge 146+ and Firefox 148+; elsewhere (e.g. Safari) a built-in shim emulates it.

## Demo

`npm run demo` from the repo root, then open `/router`. The whole demo app is routed by `<std-router>` (`demo/app/` (`main.ts`, `pages.ts`), real paths; the dev server falls back to `index.html`, the build also emits `404.html`).

## Tests

jsdom has no Navigation API: `import { createMemoryNavigation } from '@std-ui/router/testing'` and pass it as `navigation`.
