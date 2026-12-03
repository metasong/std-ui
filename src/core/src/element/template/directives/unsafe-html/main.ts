import { assertChildPart } from '../assert-child-part.js';
import { ResolvingDirective, directive, type DirectivePart, type PartInfo } from '../directive.js';
import { ChildRenderer, renderWith } from '../../parts/child-renderers/index.js';
/** Parses markup and inserts the resulting nodes before the DirectivePart's anchor; re-parses only when
 *  the markup string changes. */
class UnsafeHtmlRenderer extends ChildRenderer<string> {
	#markupStr: string | undefined;
	#childNodes: ChildNode[] = [];
	update(markup: string): boolean {
		if (this.#markupStr === markup) return true;

		this.dispose();
		const container = document.createElement('template');
		container.innerHTML = markup;
		this.#childNodes = Array.from(container.content.childNodes);
		this.anchor.before(container.content);
		this.#markupStr = markup;
		return true;
	}
	dispose(): void {
		for (const n of this.#childNodes) n.remove();
		this.#childNodes = [];
		this.#markupStr = undefined;
	}
}

/** Validates the binding position and hands the markup to `UnsafeHtmlRenderer` via
 *  `renderWith()` - `ChildPart` has no built-in knowledge of this directive. A `ResolvingDirective`, so the
 *  markup may be a signal of a string. */
class UnsafeHtmlDirective extends ResolvingDirective {
	constructor(partInfo: PartInfo) {
		super(partInfo);
		assertChildPart(partInfo, 'unsafeHtml');
	}

	override update(_part: DirectivePart, markup: string) {
		return renderWith(UnsafeHtmlRenderer, markup);
	}
}

/**
 * Unsafe HTML directive: Caller is responsible for the markup being trusted/sanitized; this
 * does no escaping.
 *
 * Escape hatch for injecting markup that's already
 * HTML string - e.g. an SVG icon loaded via `?raw` - as a child binding, bypassing the normal
 * text-node-only handling.
 *
 *   t`<button>${unsafeHtml(iconSvg)}</button>`
 *
 * UNSAFE: the string is parsed with `innerHTML` and inserted as live DOM, with no sanitizing.
 * Never pass untrusted input (user data, query params, third-party content). Injected markup can
 * run script (XSS) and, for example:
 * - inline handlers: `<img src=x onerror="...">`, `<svg onload="...">`;
 * - `javascript:` URLs: `<a href="javascript:...">`;
 * - script-capable embeds: `<iframe srcdoc>`, `<object>`, `<embed>`;
 * - steal cookies/`localStorage`, call APIs as the user, log keystrokes;
 * - spoof the UI (fake login forms, overlays) even with no JS.
 * Only use with constants or content you control; otherwise sanitize first (e.g. DOMPurify).
 */
export const unsafeHtml = directive(UnsafeHtmlDirective);
