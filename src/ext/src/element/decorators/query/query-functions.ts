// Decorator-free DOM queries: plain functions that take the host element as their first argument.
// They run the query *when called* and return the result itself - exactly what reading the matching
// decorated property returns (`@query()`, `@queryAll()`, `@queryAsync()`).
//
// Prefer the decorators where you can use them (`@query('#input') input!: HTMLInputElement | null`):
// they read as plain properties and need no boilerplate. These functions are for builds without
// decorator support. A field initializer runs once, so it can't hold a live value; for
// property-style access wrap the call in a class getter:
//
//   get input() { return queryElement<HTMLInputElement>(this, '#input'); }   // el.input

import type { UIElement } from '@std-ui/core';

/**
 * Where to look, evaluated at each read (so a root created or replaced later still works). Default: `host.renderRoot`.
 * Return `null` when it does not exist yet: the query then finds nothing.
 */
export type QueryRoot = (host: UIElement) => ParentNode | null | undefined;

/** Options of the query decorators and functions. */
export interface QueryOptions {
	/** Where to query (default: the host's `renderRoot`), e.g. `() => document` or `(host) => host.previewEl`. */
	root?: QueryRoot;
}

function rootOf(host: UIElement, options?: QueryOptions): ParentNode | null {
	return (options?.root ? options.root(host) : host.renderRoot) ?? null;
}

/** Cached `queryElement(host, selector, true)` results, per host and selector. */
const cache = new WeakMap<UIElement, Map<string, Element>>();

/**
 * The first element matching `selector` in `host.renderRoot` (or `null`) - what a `@query(selector)`
 * property returns. With `cached: true`, the first *successful* result for this host and selector is
 * kept (safe only for a node that's never replaced); a `null` miss is never cached.
 */
export function queryElement<T extends Element = HTMLElement>(host: UIElement, selector: string, cached = false, options?: QueryOptions): T | null {
	if (!cached) return rootOf(host, options)?.querySelector<T>(selector) ?? null;
	const hit = cache.get(host)?.get(selector) as T | undefined;
	if (hit) return hit;
	const found = rootOf(host, options)?.querySelector<T>(selector) ?? null;
	if (found) { // only a successful query is kept; a miss is re-queried next time
		let results = cache.get(host);
		if (!results) cache.set(host, (results = new Map()));
		results.set(selector, found);
	}
	return found;
}

/** Every element matching `selector` in `host.renderRoot` (a fresh `NodeList`) - what a `@queryAll()` property returns. */
export function queryElements<T extends Element = HTMLElement>(host: UIElement, selector: string, options?: QueryOptions): NodeListOf<T> {
	return (rootOf(host, options) ?? document.createDocumentFragment()).querySelectorAll<T>(selector);
}

/** A `Promise` of the first match, resolved after pending renders flush - what a `@queryAsync()` property returns. */
export function queryElementAsync<T extends Element = HTMLElement>(host: UIElement, selector: string, options?: QueryOptions): Promise<T | null> {
	return host.updateComplete.then(() => rootOf(host, options)?.querySelector<T>(selector) ?? null);
}

