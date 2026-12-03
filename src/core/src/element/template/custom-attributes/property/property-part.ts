import type { DirectiveSlot, PropertyPartInfo } from '../../directives/directive.js';
import { createDirectiveSlot, isDirectiveResult, noChange } from '../../directives/directive-runtime.js';
import { PartType, type Modifier, type Part, warnIgnoredModifiers } from '../../parts/part.js';
import { writeProperty } from './write-property.js';
import { hasSignal, SignalBinding } from '../../parts/signal-binding.js';
import { RawValue } from '../../parts/raw-value.js';

export class PropertyPart implements Part {
	readonly valueCount = 1;
	#value: unknown;
	#slot: DirectiveSlot | undefined; // created on the first directive value
	readonly #partInfo: PropertyPartInfo;
	readonly #el: Element;
	readonly #name: string;
	constructor(el: Element, name: string, modifiers?: readonly Modifier[]) {
		this.#el = el;
		this.#name = name;
		warnIgnoredModifiers(`.${name}`, modifiers);
		this.#partInfo = { type: PartType.ATTRIBUTE, element: el, name, property: true };
	}

	/** Follows a signal bound here (`.prop=${sig}`) so a change patches only this property. */
	#signal: SignalBinding | undefined; // created on the first signal value

	disconnect(): void {
		this.#signal?.release();
		this.#slot?.disconnect();
	}

	dispose(): void {
		this.#signal?.release();
	}

	update(values: readonly unknown[]): void {
		const value = values[0];
		// PERF-CRITICAL, keep inline: runs for every part on every render. Only an object or function can be a
		// signal, so a primitive skips `hasSignal()` with one `typeof`. Measured: calling `hasSignal(values)`
		// directly, or a `maybeSignal(value)` helper, made plain updates 6-38% slower (V8 does not inline them).
		// The same check is in child-part, boolean-part, property-part and attribute-part: if they are ever merged
		// into one shared function, re-measure first (see signal-binding-plan.md in template/).
		if ((typeof value === 'object' || typeof value === 'function') && hasSignal(values)) {
			(this.#signal ??= new SignalBinding('signal binding (property-part)', resolved => this.#apply(resolved[0]))).follow(values);
			return;
		}
		this.#signal?.release();
		this.#apply(value);
	}

	#apply(value: unknown): void {
		// `raw(x)` only stops signal following (see `update()`); once unwrapped, `x` is a plain value.
		if (value instanceof RawValue) value = value.value;
		else if (isDirectiveResult(value)) {
			this.#writeDirectiveResult((this.#slot ??= createDirectiveSlot(result => this.#writeDirectiveResult(result))).apply(this.#partInfo, value));
			return;
		}
		this.#slot?.disconnect();
		this.#write(value);
	}

	/** What a directive's `update()` returned, on a render or later when one of its signal arguments changed. */
	#writeDirectiveResult(result: unknown): void {
		if (result !== noChange) this.#write(result);
	}

	#write(value: unknown): void {
		if (Object.is(value, this.#value)) return;
		this.#value = value;
		writeProperty(this.#el, this.#name, value);
	}
}
