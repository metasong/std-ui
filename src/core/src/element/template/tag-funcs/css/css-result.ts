// The stylesheet model behind `css` (`index.ts`) and what `UIElement`'s styling code (`element-styles.ts`) needs
// from it. Kept apart from `index.ts` so `element-styles.ts` can import it without a cycle.

/** The result of calling `css` - a cacheable wrapper around the literal's resolved CSS text. */
export class CSSResult {
	readonly cssText: string;
	#styleSheet?: CSSStyleSheet;

	constructor(cssText: string) {
		this.cssText = cssText;
	}

	/** Lazily constructs (once) and returns the `CSSStyleSheet` for this result's `cssText`. */
	get styleSheet(): CSSStyleSheet {
		if (!this.#styleSheet) {
			this.#styleSheet = new CSSStyleSheet();
			this.#styleSheet.replaceSync(this.cssText);
		}
		return this.#styleSheet;
	}

	toString(): string {
		return this.cssText;
	}
}

export type CSSResultGroup = CSSResult | readonly CSSResultGroup[];

/** Flattens a `CSSResultGroup` (possibly nested arrays) into a flat list of distinct `CSSStyleSheet`s, in order. */
export function flattenCSSResults(group: CSSResultGroup): CSSStyleSheet[] {
	return mapCSS(group, r => r.styleSheet);
}

/** Flattens a `CSSResultGroup` (possibly nested arrays) into its concatenated `cssText`, in order. */
export function flattenCSSText(group: CSSResultGroup): string {
	return mapCSS(group, r => r.cssText).join('\n');
}

function mapCSS<T>(group: CSSResultGroup, fn: (r: CSSResult) => T, out: T[] = []): T[] {
	if (group instanceof CSSResult) out.push(fn(group));
	else for (const g of group) mapCSS(g, fn, out);
	return out;
}

/**
 * Rewrites bare `:host` selectors to `:scope`, so the same `static styles` literal (typically
 * authored with `:host` for the shadow-DOM case) also works when adapted for light DOM via an
 * `@scope (...)` block (see `UIElement`'s light-DOM styling in `ui-element.ts`) - inside such a
 * block, `:scope` matches the scope root (the element(s) the `@scope` selector matched), exactly
 * like `:host` matches the shadow host.
 */
export function hostSelectorsToScope(cssText: string): string {
	// `:host(<sel>)` -> `:scope:is(<sel>)` (`:scope` isn't functional); allows one level of nested parens.
	// `:host-context(<sel>)` -> the host itself or any descendant of <sel>. Must run first: `:host\b` would
	// otherwise also match its `:host` prefix (`-` is a word boundary) and yield a broken `:scope-context`.
	return cssText
		.replace(/:host-context\(((?:[^()]|\([^()]*\))*)\)/g, ':scope:is($1, $1 *)')
		.replace(/:host\(((?:[^()]|\([^()]*\))*)\)/g, ':scope:is($1)')
		.replace(/:host(?![\w-])/g, ':scope');
}
