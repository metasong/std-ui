import type { ChildPartInfo, DirectiveSlot } from '../directives/directive.js';
import { createDirectiveSlot, isDirectiveResult, noChange } from '../directives/directive-runtime.js';
import { PartType } from './part.js';
import type { Part } from './part.js';
import { hasSignal, SignalBinding } from './signal-binding.js';
import { warnMisplacedValue } from './misplaced-value.js';
import { DEV } from '../../../dev/flag.js';
import {
	isRenderWith,
	isTemplateResult,
	ListRenderer,
	TemplateRenderer,
	TextRenderer,
	type ChildRenderer,
	type ChildRendererClass,
} from './child-renderers/index.js';

/** Maps a resolved (post-directive) value to the renderer class that handles it, plus the value
 *  that renderer expects; `undefined` means "render nothing". */
function pickRenderer(value: unknown): { Ctor: ChildRendererClass; value: unknown } | undefined {
	if (isRenderWith(value)) return { Ctor: value.Ctor, value: value.value };
	if (Array.isArray(value)) return { Ctor: ListRenderer, value };
	if (isTemplateResult(value)) return { Ctor: TemplateRenderer, value };
	if (value == null || value === false) return undefined;
	return { Ctor: TextRenderer, value: String(value) };
}

/** Binds a child-content position, anchored by a persistent comment node (`anchor`) in the DOM. */
export class ChildPart implements Part {
	readonly valueCount = 1;
	#renderer: ChildRenderer<any> | undefined;
	/** The `Directive` instance bound here, if a `directive()`-made value (e.g. `unsafeHtml()`) was
	 *  ever applied to this position; reused across renders - see `directives/directive.ts`. */
	#slot: DirectiveSlot | undefined; // created on the first directive value
	/** This position's `ChildPartInfo`, built once and handed to directives - see `directives/directive.ts`. */
	#partInfo: ChildPartInfo;
	readonly #anchor: Comment;
	readonly #host: unknown;
	constructor(anchor: Comment, host?: unknown) {
		this.#anchor = anchor;
		this.#host = host;
		this.#partInfo = { type: PartType.CHILD, anchor };
	}

	/** The comment marking the end of this part's content. @internal */
	get endNode(): Comment {
		return this.#anchor;
	}

	/** Follows a signal bound here (`${this.view}`) so a change patches only this slot. */
	#signal: SignalBinding | undefined; // created on the first signal value

	update(values: readonly unknown[]): void {
		const value = values[0];
		// PERF-CRITICAL, keep inline: runs for every part on every render. Only an object or function can be a
		// signal, so a primitive skips `hasSignal()` with one `typeof`. Measured: calling `hasSignal(values)`
		// directly, or a `maybeSignal(value)` helper, made plain updates 6-38% slower (V8 does not inline them).
		// The same check is in child-part, boolean-part, property-part and attribute-part: if they are ever merged
		// into one shared function, re-measure first (see signal-binding-plan.md in template/).
		if ((typeof value === 'object' || typeof value === 'function') && hasSignal(values)) {
			(this.#signal ??= new SignalBinding('signal binding (child-part)', resolved => this.#apply(resolved[0]))).follow(values);
			return;
		}
		this.#signal?.release();
		this.#apply(value);
	}

	#apply(value: unknown): void {
		if (DEV) warnMisplacedValue(value, 'child');
		if (isDirectiveResult(value)) this.#render((this.#slot ??= createDirectiveSlot(v => this.#render(v))).apply(this.#partInfo, value));
		else {
			this.#slot?.disconnect();
			this.#render(value);
		}
	}

	/** Renders a value that is final: not a signal, not a directive. A directive's `update()` result arrives here, on a
	 *  render or later when one of its signal arguments changed. */
	#render(value: unknown): void {
		if (value === noChange) return;
		const picked = pickRenderer(value);
		if (!picked) {
			this.#clear();
			return;
		}
		if (this.#renderer?.constructor === picked.Ctor && this.#renderer.update(picked.value)) return;
		this.#clear();
		this.#renderer = new picked.Ctor(this.#anchor, this.#host);
		this.#renderer.update(picked.value);
	}

	#clear(): void {
		this.#renderer?.dispose();
		this.#renderer = undefined;
	}

	/** Runs `disconnected()` on this part's directive and on directives in its nested content,
	 *  leaving the DOM untouched (so a detached element keeps its last rendered output). */
	disconnect(): void {
		this.#signal?.release();
		this.#slot?.disconnect();
		this.#renderer?.disconnect();
	}

	/** Removes this part's content and its anchor. @internal */
	dispose(): void {
		this.#signal?.release();
		this.#slot?.disconnect();
		this.#clear();
		this.#anchor.remove();
	}
}
