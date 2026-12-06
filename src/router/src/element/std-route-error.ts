import { css, state, t, tag, UIElement } from '@std-ui/core';
import { DEV } from '../dev/flag.js';
import type { RouteDef } from '../types.js';

/** `error` as a printable string: the stack (which includes name and message) for `Error`s, otherwise `String(error)`. */
function describe(error: unknown): string {
	if (error instanceof Error) return error.stack || `${error.name}: ${error.message}`;
	try {
		return typeof error === 'string' ? error : (JSON.stringify(error) ?? String(error));
	} catch {
		return String(error);
	}
}

/**
 * Default error view, rendered by `<std-outlet>` when navigation fails and neither the route nor the
 * `<std-router error-element>` names an error element.
 *
 * - Development: the error message and stack trace.
 * - Production: a generic message with "Try again" and "Go home" actions; error details stay in the console.
 *
 * Override per route with `RouteDef.errorElement`, for the whole router with `<std-router error-element="my-error">`
 * (or the `errorElement` property). A custom element receives `error`, `params`, `data` and `route` as properties.
 */
@tag('std-route-error')
export class StdRouteError extends UIElement {
	static override shadowRootOptions = { mode: 'open' } as const;
	static override styles = css`
		:host { display: block; box-sizing: border-box; max-width: 48rem; margin: 2rem auto; padding: 1.5rem; font-family: system-ui, sans-serif; }
		:host([dev]) { border-left: 4px solid #c0392b; background: rgba(192, 57, 43, 0.08); }
		h1 { margin: 0 0 0.5rem; font-size: 1.4rem; }
		p { margin: 0.5rem 0; line-height: 1.5; }
		pre { margin: 1rem 0 0; padding: 0.75rem; overflow: auto; font-size: 0.8rem; background: rgba(127, 127, 127, 0.15); border-radius: 4px; white-space: pre-wrap; }
		nav { display: flex; gap: 1rem; margin-top: 1rem; }
		a { color: inherit; }
	`;

	readonly #error = state<unknown>(undefined);
	/** Set by the outlet after the element is attached. */
	get error(): unknown {
		return this.#error.get();
	}
	set error(value: unknown) {
		this.#error.set(value);
	}
	// Set by the outlet; unused here but accepted so the outlet can assign them uniformly.
	params: Record<string, string> = {};
	data: unknown;
	route?: RouteDef;

	protected override connect(): void {
		this.toggleAttribute('dev', DEV);
		this.setAttribute('role', 'alert');
	}

	protected override template() {
		return () => {
			const error = this.error;
			if (DEV) {
				return t`
					<h1>Navigation failed</h1>
					<p>${error instanceof Error ? error.message : String(error ?? '')}</p>
					<pre>${describe(error)}</pre>
					<p><small>This detail is shown in development only. Provide <code>errorElement</code> on the route or router to customise this view.</small></p>`;
			}
			return t`
				<h1>Something went wrong</h1>
				<p>We couldn't load this page. Please try again, or return to the home page.</p>
				<nav>
					<a href="" @click=${(e: Event) => { e.preventDefault(); location.reload(); }}>Try again</a>
					<a href="/">Go home</a>
				</nav>`;
		};
	}
}
