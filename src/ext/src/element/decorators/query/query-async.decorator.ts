import type { UIElement } from '@std-ui/core';
import { assertPlainField } from './assert-plain-field.js';
import { queryElementAsync, type QueryOptions } from './query-functions.js';

/**
 * Read-only field that resolves to a `Promise` of `this.renderRoot.querySelector(selector)`, waiting first for
 * `this.updateComplete` (see `../../ui-element.ts`) so it reflects DOM produced by any render/effect
 * still pending at the time it's read.
 *
 * Needed because signal writes are synchronous but DOM updates are microtask-batched — `@query()`
 * would see stale DOM if read immediately after a write that changes conditional `template()` markup.
 * See `./README.md#why-queryasync-exists`.
 *
 * ```ts
 * @queryAsync('.lazy') lazy!: Promise<HTMLElement | null>;
 * ```
 */
export function queryAsync<T extends Element = HTMLElement>(selector: string, options?: QueryOptions) {
	return function queryAsyncDecorator(_value: undefined, context: ClassFieldDecoratorContext<UIElement, Promise<T | null>>): void {
		assertPlainField(context, 'queryAsync');
		const key = context.name;
		context.addInitializer(function (this: UIElement): void {
			Object.defineProperty(this, key, {
				get: (): Promise<T | null> => queryElementAsync<T>(this, selector, options),
				enumerable: true,
				configurable: true,
			});
		});
	};
}
