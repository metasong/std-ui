// --- SignalBinding: lets a part own the reactive update of a bound signal. ------------------------
//
// When a value bound in a child or attribute position is a signal itself (`${this.count}`, not
// `${this.count.get()}`), `template()` never reads it, so the host's template effect is not
// subscribed to it. The part subscribes instead, with its own effect, and patches only its slot.
// See `../signal-binding-plan.md`.
//
// The engine is shape-agnostic: a `SignalSchema` says where the signals are inside the bound input and how to
// rebuild the input with their values. Parts bind a flat array of slot values (`valuesSchema`, the default);
// directives bind their arguments (`directives/signal-args.ts`).
import { effect } from '../../../reactive/effect/effect.js';
import { watchSignal } from '../../../reactive/effect/watch-signal.js';
import { isReadableSignal, peekSignal, type ReadableSignal } from '../../../reactive/signal/index.js';
import { untrack } from '../../../reactive/signal/tracking.js';
/** How `SignalBinding` reads a bound input of type `I`. */
export interface SignalSchema<I, R> {
	/** The signals inside `input`, in a stable order. Allocation is fine: only inputs that hold a signal get here. */
	signals(input: I): readonly ReadableSignal<unknown>[];
	/** `input` with every signal replaced by `read(signal)`. */
	resolve(input: I, read: (signal: ReadableSignal<unknown>) => unknown): R;
	/** Read a signal that has a `deep()` (a `store()` node) through `deep(levels)`, so a change within `levels` of it
	 *  re-runs the binding. Omit it to read `get()`, which tracks replacement only. */
	readonly levels?: number;
	/** Whether `next` holds the same signals as `prev`. Optional speed-up for the per-render check: without it the
	 *  binding compares `signals(prev)` with `signals(next)`, which allocates. */
	sameSignals?(prev: I, next: I): boolean;
	/** Whether re-applying `next` after `prev` (same signals) would change nothing. Omit to always re-apply. */
	unchanged?(prev: I, next: I): boolean;
}

/** A part's slot values: signals are direct elements, plain values pass through. */
export const valuesSchema: SignalSchema<readonly unknown[], unknown[]> = {
	signals(values) {
		const out: ReadableSignal<unknown>[] = [];
		for (let i = 0; i < values.length; i++) if (isReadableSignal(values[i])) out.push(values[i] as ReadableSignal<unknown>);
		return out;
	},
	resolve(values, read) {
		const out = new Array<unknown>(values.length);
		for (let i = 0; i < values.length; i++) {
			const v = values[i];
			out[i] = isReadableSignal(v) ? read(v) : v;
		}
		return out;
	},
	// Runs on every render of a bound part, so it walks the arrays without allocating. Plain next to plain may
	// differ, e.g. the second slot of html`<div class="${this.kind} ${'static-or-changing'}">`.
	sameSignals(prev, next) {
		if (prev.length !== next.length) return false;
		for (let i = 0; i < prev.length; i++) {
			if ((isReadableSignal(prev[i]) || isReadableSignal(next[i])) && prev[i] !== next[i]) return false;
		}
		return true;
	},
	unchanged(prev, next) {
		for (let i = 0; i < prev.length; i++) if (!Object.is(prev[i], next[i])) return false;
		return true;
	},
};

/**
 * Owns at most one subscription that mirrors the signals inside a bound input into its owner. The owner calls
 * `follow(input)` on every render that holds a signal and `release()` on every render that does not.
 */
export class SignalBinding<I = readonly unknown[], R = unknown[]> {
	#dispose: (() => void) | undefined;
	#signals: readonly ReadableSignal<unknown>[] = [];
	#input!: I;
	readonly #name: string;
	readonly #apply: (resolved: R) => void;
	readonly #schema: SignalSchema<I, R>;
	/** How the effect path reads each signal: `get()`, or `deep(levels)` for a schema that sets `levels`. */
	readonly #read: (signal: ReadableSignal<unknown>) => unknown;

	/**
	 * Created by a part or directive slot on first need (`this.#signal ??= new SignalBinding(...)`), so owners that
	 * never see a signal pay nothing.
	 *
	 * @param name Labels the owner in cycle errors. Pass a string literal (shared, not built per
	 *   binding), e.g. `'signal binding (child-part)'`.
	 * @param apply Called with the input's resolved form: every signal replaced by its current value, the rest
	 *   as it was. Runs once per `follow()` that changes something, and on every signal change.
	 * @param schema Where the signals are in the input. Defaults to `valuesSchema` (a flat array).
	 */
	constructor(name: string, apply: (resolved: R) => void, schema: SignalSchema<I, R> = valuesSchema as unknown as SignalSchema<I, R>) {
		this.#name = name;
		this.#apply = apply;
		this.#schema = schema;
		this.#read = schema.levels === undefined ? readTracked : readDeep(schema.levels);
	}

	/**
	 * Binds the signals inside `input` and applies it, now and on every signal change. Call it again with the next
	 * render's input: the same signals keep the existing subscription (only `input` is replaced, and applied again
	 * unless the schema says nothing changed); different signals rebind.
	 */
	follow(input: I): void {
		const schema = this.#schema;
		const prev = this.#input;
		this.#input = input;
		let signals: readonly ReadableSignal<unknown>[] | undefined;
		if (this.#dispose) {
			const same = schema.sameSignals ? schema.sameSignals(prev, input) : sameList(this.#signals, (signals = schema.signals(input)));
			if (same) {
				if (!schema.unchanged?.(prev, input)) this.#apply(schema.resolve(input, peekSignal));
				return;
			}
			this.#dispose();
			this.#dispose = undefined;
		}
		signals ??= schema.signals(input);
		this.#signals = signals;
		if (signals.length === 0) {
			this.#apply(schema.resolve(input, peekSignal));
			return;
		}
		// The common case, one signal: watch it directly, with no effect (and no computed on top of the signal)
		// in between. `watchSignal` already runs untracked. It only sees a node's own signal (replacement), so a deep
		// node takes the effect below.
		if (signals.length === 1 && !(schema.levels !== undefined && hasDeep(signals[0]))) {
			this.#dispose = watchSignal(signals[0], () => this.#apply(schema.resolve(this.#input, peekSignal)), this.#name);
			return;
		}
		// `effect()` runs untracked for its creator, so the host's template effect (the owner may be created inside
		// it) does not pick these signals up as its own dependencies.
		this.#dispose = effect(() => {
			// Only the signals bound here are dependencies; whatever `apply` reads (directives, nested
			// templates) must not become one.
			const resolved = schema.resolve(this.#input, this.#read);
			untrack(() => this.#apply(resolved));
		}, null, { name: this.#name }); // a name, not a dev creation stack: that would only point here
	}

	/** Stops following the signals. The next `follow()` binds again. */
	release(): void {
		this.#dispose?.();
		this.#dispose = undefined;
		this.#signals = [];
		this.#input = undefined as I;
	}
}

const readTracked = (signal: ReadableSignal<unknown>): unknown => signal.get();

// Duck-typed, as ext's `readValue` is: core does not know the store.
type Deep = { deep?: (levels: number) => unknown };
const hasDeep = (signal: ReadableSignal<unknown>): boolean => typeof (signal as Deep).deep === 'function';
const readDeep = (levels: number) => (signal: ReadableSignal<unknown>): unknown =>
	hasDeep(signal) ? (signal as Deep).deep!(levels) : signal.get();

function sameList(a: readonly ReadableSignal<unknown>[], b: readonly ReadableSignal<unknown>[]): boolean {
	if (a.length !== b.length) return false;
	for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
	return true;
}

/** Whether any of `values` is a signal (so the part should `follow()` it). */
export function hasSignal(values: readonly unknown[]): boolean {
	// Runs for every part on every render, so the common case (a primitive) must cost one `typeof` and
	// no call: only objects and functions can be signals.
	for (let i = 0; i < values.length; i++) {
		const v = values[i];
		if ((typeof v === 'object' || typeof v === 'function') && isReadableSignal(v)) return true;
	}
	return false;
}