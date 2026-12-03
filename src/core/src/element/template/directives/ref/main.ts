import { DEV } from '../../../../dev/flag.js';
import { Directive, directive, noChange, type ElementPartInfo, type PartInfo } from '../directive.js';
import { PartType } from '../../parts/part.js';
import { state, type State } from '../../../../reactive/signal/index.js';
import { assertPosition } from '../assert-child-part.js';
import { addRef, removeRef, Refs } from './refs.js';

/** A signal holding the rendered element, filled in by `ref()`: `undefined` before the first render and after
 *  teardown. Read it with `.get()` (tracked in effects/templates), or `.peek()` for an untracked read. */
export type Ref<T extends Element = Element> = State<T | undefined>;
/** Called with the element when it renders, and with `undefined` when the binding is torn down
 *  or switched to another ref. */
export type RefCallback<T extends Element = Element> = (el: T | undefined) => void;

export type RefOrCallback<T extends Element = Element> = Ref<T> | RefCallback<T> | Refs<T>;

/** Creates an empty `Ref` to pass to `ref()`, e.g. `const input = createRef<HTMLInputElement>()`. */
export function createRef<T extends Element = Element>(): Ref<T> {
	return state<T | undefined>(undefined);
}

/**
 * `ref` directive: gives access to the element it is bound to
 * Bound on the element itself, no attribute name:
 *
 *   const input = createRef<HTMLInputElement>();
 *   t`<input ${ref(input)}>`;          // input() is the element after render
 *   t`<input ${ref(el => el?.focus())}>`; // callback form
 *   t`<li ${ref(items)}>`;                // createRefs(): every bound element, in document order
 *
 * The ref is cleared (or the callback called with `undefined`) when the binding is torn down
 * or later given a different `Ref` (or switched between a `Ref` and a callback). A callback replaced by
 * another callback is not a switch, so an inline `ref(el => ...)` runs once, not on every render.
 */
class RefDirective extends Directive {
	#ref: RefOrCallback | undefined;
	/** Element `#ref` was last told about; re-renders with the same ref and element are no-ops. */
	#element: Element | undefined;
	/** Host passed to `render()`; callback refs are called with it as `this`. */
	#host: unknown;

	constructor(partInfo: PartInfo) {
		super(partInfo);
		assertPosition(partInfo.type === PartType.ELEMENT, 'ref', DEV && 'an element, e.g. <input ${ref(r)}>');
	}

	override update(part: ElementPartInfo, ref: RefOrCallback): typeof noChange {
		this.#host = part.host;
		if (ref !== this.#ref) {
			// Two callbacks are the same binding: an inline `ref(el => ...)` is a new function on every render,
			// so a changed identity says nothing. Keep the latest one (teardown calls it) without notifying.
			// Refs (stable signals) and callback <-> ref changes are real switches: clear the old one first.
			if (this.#ref && isCallback(this.#ref) && isCallback(ref)) {
				this.#ref = ref;
			} else {
				this.#set(undefined);
				this.#ref = ref;
				this.#element = undefined;
			}
		}
		if (this.#element !== part.element) {
			// A Refs collects several elements, so the previous one must be removed explicitly.
			if (this.#ref instanceof Refs && this.#element) this.#ref[removeRef](this.#element);
			this.#element = part.element;
			this.#set(part.element);
		}
		return noChange;
	}

	override disconnected(): void {
		this.#set(undefined);
		this.#ref = undefined;
		this.#element = undefined;
	}

	#set(el: Element | undefined): void {
		const ref = this.#ref;
		if (!ref) return;
		if (ref instanceof Refs) {
			// Removed by identity, so another binding's element in the same list is never touched.
			if (el) ref[addRef](el);
			else if (this.#element) ref[removeRef](this.#element);
		} else if (isRef(ref)) {
			// Only clear a ref that still points at our element, so a ref handed to another binding isn't wiped.
			if (el || ref.peek() === this.#element) ref.set(el);
		} else ref.call(this.#host, el);
	}
}

/** A `Ref` is a signal (an object); a callback is a function: tell them apart by `set`. Test `Refs` first. */
function isRef(ref: RefOrCallback): ref is Ref {
	return !(ref instanceof Refs) && 'set' in ref;
}
function isCallback(ref: RefOrCallback): ref is RefCallback {
	return typeof ref === 'function';
}

export const ref = directive(RefDirective);
