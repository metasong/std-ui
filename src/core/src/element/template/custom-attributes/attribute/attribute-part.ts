import type { AttributePartInfo, DirectiveSlot } from '../../directives/directive.js';
import { createDirectiveSlot, isDirectiveResult, noChange } from '../../directives/directive-runtime.js';
import { PartType, type Modifier, type Part, warnIgnoredModifiers } from '../../parts/part.js';
import { hasSignal, SignalBinding } from '../../parts/signal-binding.js';
import { warnMisplacedValue } from '../../parts/misplaced-value.js';
import { DEV } from '../../../../dev/flag.js';
import { usageError } from '../../../../util.js';

/**
 * Binds an attribute's full value, which may be composed of static text segments (`literals`)
 * interleaved with any number of interpolations - mirroring how the tagged template itself is
 * structured: `literals.length === valueCount + 1`. Defaults to `['', '']` (a bare `attr=${v}`
 * with no static text), the only shape that supports attribute *removal* via `null`/`undefined`,
 * since a value sitting next to static text can't be meaningfully "absent".
 */
export class AttributePart implements Part {
	readonly valueCount: number;
	/** Last string written via `setAttribute`, or `null` once removed; `undefined` before any update. */
	#committed: string | null | undefined;
	/** The `Directive` instance bound here, if a `directive()`-made value was ever applied to this
	 *  position; reused across renders (so it can keep its own state) as long as the same directive
	 *  function keeps being used - see `directives/directive.ts`. Keyed by that value's index among this
	 *  attribute's interpolations, since an attribute mixing static text with a directive (see
	 *  `#applyWithStaticText` below) may in principle hold more than one. */
	#slots: DirectiveSlot[] = [];
	/** This position's `AttributePartInfo`, built once and handed to directives - see `directives/directive.ts`. */
	#partInfo: AttributePartInfo;
	readonly #el: Element;
	readonly #name: string;
	readonly #literals: readonly string[];
	constructor(el: Element, name: string, literals: readonly string[] = ['', ''], modifiers?: readonly Modifier[]) {
		this.#el = el;
		this.#name = name;
		this.#literals = literals;
		warnIgnoredModifiers(name, modifiers);
		this.valueCount = literals.length - 1;
		this.#partInfo = { type: PartType.ATTRIBUTE, element: el, name };
	}

	/** Runs `disconnected()` on every bound directive and forgets them. */
	disconnect(): void {
		this.#signal?.release();
		this.#disconnectSlots();
	}

	dispose(): void {
		this.#signal?.release();
	}

	#disconnectSlots(): void {
		for (const s of this.#slots) s.disconnect();
		this.#slots = [];
	}

	/** Follows signals bound here (`class=${this.cls}`) so a change patches only this attribute. */
	#signal: SignalBinding | undefined; // created on the first signal value

	update(values: readonly unknown[]): void {
		const first = values[0];
		// PERF-CRITICAL, keep inline: runs for every part on every render. Only an object or function can be a
		// signal, so a primitive skips `hasSignal()` with one `typeof`. Measured: calling `hasSignal(values)`
		// directly, or a `maybeSignal(value)` helper, made plain updates 6-38% slower (V8 does not inline them).
		// The same check is in child-part, boolean-part, property-part and attribute-part: if they are ever merged
		// into one shared function, re-measure first (see signal-binding-plan.md in template/).
		// Here `values.length > 1` also forces the check: a later slot of a multi-slot attribute can be a signal.
		if ((values.length > 1 || typeof first === 'object' || typeof first === 'function') && hasSignal(values)) {
			(this.#signal ??= new SignalBinding('signal binding (attribute-part)', resolved => this.#apply(resolved))).follow(values);
			return;
		}
		this.#signal?.release();
		this.#apply(values);
	}

	#apply(values: readonly unknown[]): void {
		if (DEV) for (const value of values) warnMisplacedValue(value, 'attribute');
		const hasDirective = values.some(isDirectiveResult);
		if (!hasDirective) this.#disconnectSlots();
		const isBareSingleValue = this.#literals.length === 2 && this.#literals[0] === '' && this.#literals[1] === '';

		if (isBareSingleValue && isDirectiveResult(values[0])) {
			this.#commitDirectiveValue(this.#slot(0).apply(this.#partInfo, values[0]));
			return;
		}

		if (isBareSingleValue && values[0] == null) {
			this.#commitValue(null);
			return;
		}

		// An attribute mixing static text (and/or other plain interpolations) alongside one or more
		// directive-made values, e.g. `style="${styleMap(styles)}border:1px solid red;"` - see
		// `#applyWithStaticText()`. This part has no built-in knowledge of what kind of directive is
		// involved (`classMap`, `styleMap`, or anything else) - that's entirely up to whichever
		// `Directive` subclass reads `part.staticText` (`./directive.js`).
		if (hasDirective) {
			this.#applyWithStaticText(values);
			return;
		}

		let composed = this.#literals[0];
		for (let i = 0; i < values.length; i++) composed += (values[i] == null ? '' : String(values[i])) + this.#literals[i + 1];

		this.#commitValue(composed);
	}

	/**
	 * Handles an attribute that mixes static text (and/or other plain-value interpolations) with
	 * one or more directive-made values. A plain `setAttribute(name, composed)` - this part's usual
	 * fallback for mixed values - can't represent a directive that applies itself imperatively
	 * (`classMap`/`styleMap` via `classList`/`element.style`, say): stringifying its `DirectiveResult`
	 * object into the composed text would silently produce garbage instead of ever invoking it (the
	 * bug this method exists to fix). Instead: compute `staticText` - the surrounding literal/plain
	 * content with every directive's own slot replaced by `''` - then hand each directive value its
	 * own `part.staticText` (`./directive.js`) so *it* can decide how to combine the two (this part
	 * has no idea how; see that field's own doc comment). Throws if a directive ignores
	 * `staticText` and resolves to something other than `noChange` - this part can't fold an
	 * imperative directive's effect back into one composed attribute string.
	 */
	#applyWithStaticText(values: readonly unknown[]): void {
		let staticText = this.#literals[0];
		for (let i = 0; i < values.length; i++) {
			const value = values[i];
			if (!isDirectiveResult(value)) staticText += value == null ? '' : String(value);
			staticText += this.#literals[i + 1];
		}
		const partInfo: AttributePartInfo = { ...this.#partInfo, staticText };

		for (let i = 0; i < values.length; i++) {
			const value = values[i];
			if (!isDirectiveResult(value)) continue;

			const result = this.#slot(i).apply(partInfo, value);
			if (result !== noChange) {
				throw usageError(DEV && `std-ui html: a directive bound inside a "${this.#name}" attribute alongside static text must ` +
					`apply itself imperatively (return noChange from update(), reading part.staticText) - a ` +
					`directive that resolves to its own string/value can't be combined with static text in ` +
					`the same "${this.#name}" attribute.`, 'directive');
			}
		}
		// Same reasoning as the bare-directive branch above: this part's own DOM mutations weren't
		// routed through `setAttribute`, so any stale composed-string tracking is no longer valid.
		this.#committed = undefined;
	}

	#slot(index: number): DirectiveSlot {
		return (this.#slots[index] ??= createDirectiveSlot(value => this.#commitDirectiveValue(value)));
	}

	/** What a directive's `update()` returned, on a render or later when one of its signal arguments changed. */
	#commitDirectiveValue(value: unknown): void {
		if (value === noChange) {
			// The directive applied its own update imperatively (e.g. via classList/el.style), not
			// via setAttribute - forget any stale #committed string so a later plain value can't be
			// mistaken for "unchanged" against DOM state that was actually mutated some other way.
			this.#committed = undefined;
			return;
		}
		this.#commitValue(value);
	}

	/** Shared commit path for a bare single value, whether it came straight from `values[0]` or
	 *  from a directive's `update()`: `null`/`undefined` removes the attribute, anything
	 *  else is stringified and set, no-op'ing when unchanged from last time. */
	#commitValue(value: unknown): void {
		if (value == null) {
			if (this.#committed === null) return;
			this.#committed = null;
			this.#el.removeAttribute(this.#name);
			return;
		}
		const str = String(value);
		if (str === this.#committed) return;
		this.#committed = str;
		this.#el.setAttribute(this.#name, str);
	}
}
