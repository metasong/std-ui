import { markSignal, state, untrack, type ReadableSignal, type State } from '../../../../reactive/signal/index.js';

/** Bound by `ref()` only. Symbol keys keep the write side off the public surface of `Refs`. */
export const addRef = Symbol('std-ui.refs.add');
export const removeRef = Symbol('std-ui.refs.remove');

// compareDocumentPosition is implementation-specific for nodes in different trees; the order of those is unspecified.
const byDocumentPosition = (a: Node, b: Node): number =>
	a === b ? 0 : a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;

/**
 * Read-only signal of every element bound with `ref(refs)`, in document order. It notifies only when an
 * element is added or removed, not when rows are merely reordered; each read returns a fresh array.
 */
export class Refs<T extends Element = Element> implements ReadableSignal<readonly T[]> {
	/** Count per element: one element may be bound twice (`<a ${ref(r)} ${ref(r)}>`), and one teardown must not drop the other. */
	readonly #counts = new Map<T, number>();
	/** One signal for any membership change, so n elements mounting in one render notify once per read, not per add. */
	readonly #version: State<number> = state(0);

	/** Sorted on every read, not cached: `map` can reorder rows without re-running `ref` (the element is
	 *  unchanged), so no event tells a cache the DOM order moved. */
	get(): readonly T[] {
		this.#version.get();
		return [...this.#counts.keys()].sort(byDocumentPosition);
	}

	peek(): readonly T[] {
		return untrack(() => this.get());
	}

	#changed(): void {
		this.#version.set(this.#version.peek() + 1);
	}

	/** @internal */
	[addRef](el: T): void {
		const n = this.#counts.get(el) ?? 0;
		this.#counts.set(el, n + 1);
		if (n === 0) this.#changed();
	}

	/** @internal */
	[removeRef](el: T): void {
		const n = this.#counts.get(el);
		if (n === undefined) return;
		if (n > 1) {
			this.#counts.set(el, n - 1);
			return;
		}
		this.#counts.delete(el);
		this.#changed();
	}
}
markSignal(Refs.prototype);

/** Creates an empty `Refs` to pass to `ref()`: every element bound to it is collected, e.g. rows of a `map`. */
export function createRefs<T extends Element = Element>(): Refs<T> {
	return new Refs<T>();
}
