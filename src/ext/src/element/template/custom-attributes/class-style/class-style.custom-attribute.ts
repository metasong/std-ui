// --- `class.name=${on}` / `style.prop=${value}`: bind one entry of the class/style attribute. -------
//
// Built only on std-ui's public custom-attribute API. Importing `@std-ui/ext` registers both (see `../register.ts`). The
// single modifier names the entry; everything else about the binding is validated here.

import { type CustomAttribute, type AttributeInfo, type Part } from '@std-ui/core';
import { DEV } from '../../../../dev/flag.js';

type ApplyEntry = (el: Element, entry: string, value: unknown) => void;

/** Sets one entry of an attribute via `apply`. Re-applies only when the value changes. */
class EntryPart implements Part {
	readonly valueCount: number;
	#value: unknown;
	constructor(
		private readonly el: Element,
		private readonly entry: string,
		private readonly apply: ApplyEntry,
		private readonly literals: readonly string[],
	) {
		this.valueCount = literals.length - 1;
	}

	update(values: readonly unknown[]): void {
		const value = this.#compose(values);
		if (Object.is(value, this.#value)) return;
		this.#value = value;
		this.apply(this.el, this.entry, value);
	}

	/** A bare `${v}` passes `v` itself, so `null` can still mean "remove"; next to static text there is no absent value. */
	#compose(values: readonly unknown[]): unknown {
		const { literals } = this;
		if (literals.length === 2 && literals[0] === '' && literals[1] === '') return values[0];
		let text = literals[0];
		for (let i = 0; i < values.length; i++) text += (values[i] == null ? '' : String(values[i])) + literals[i + 1];
		return text;
	}
}
/** An extension for plain attribute `name` (no sigil) whose single modifier is the entry to set. */
function entryAttributeExtension(name: string, apply: ApplyEntry, single: boolean): CustomAttribute {
	return {
		sigil: '',
		name,
		single,
		followSignals: true,
		matches: b => b.modifiers.length > 0 || b.arg !== undefined,
		validate(b: AttributeInfo) {
			if (b.arg !== undefined) throw new Error(DEV ? `std-ui html: "${name}:${b.arg}" - ":arg" is not supported on ${name}.` : 'std-ui: ":arg" unsupported');
			if (b.modifiers.length !== 1 || b.modifiers[0].value !== undefined) {
				throw new Error(DEV ? `std-ui html: ${name} takes exactly one entry, e.g. ${name}.entry=\${value}.` : `std-ui: ${name} takes one entry`);
			}
		},
		createPart: (el, b, _host, value) => new EntryPart(el, b.modifiers[0].name, apply, value.literals),
	};
}

/** `class.active=${on}`: toggles one class by truthiness. */
export const classAttributeExtension = entryAttributeExtension('class', (el, entry, value) => {
	el.classList.toggle(entry, Boolean(value));
}, true);

/** A trailing `!important` (any case, optional space after `!`), which `setProperty` would reject as part of the value. */
const IMPORTANT_RE = /\s*!\s*important\s*$/i;

/** `style.color=${c}`: `setProperty` (kebab-case, `--custom` works); `null`/`undefined`/`false` removes it.
 *  A trailing `!important` becomes the priority argument (`setProperty` silently ignores a value that contains it).
 *  Also takes static text and several interpolations, `style.width="${n}px"`, which are joined into one value. */
export const styleAttributeExtension = entryAttributeExtension('style', (el, entry, value) => {
	const style = (el as HTMLElement).style;
	if (value == null || value === false) { style.removeProperty(entry); return; }
	const text = String(value);
	if (IMPORTANT_RE.test(text)) style.setProperty(entry, text.replace(IMPORTANT_RE, ''), 'important');
	else style.setProperty(entry, text);
}, false);