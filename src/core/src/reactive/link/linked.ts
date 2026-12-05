// Writable value derived from a source signal: `linkSignal()`. Follows the source, and `set()` overrides
// it until the source changes again (same model as Angular's `linkedSignal`).

import { Computed } from '../signal/computed.js';
import { isWritableSignal, markSignal, peekSignal, type SignalLike, type WritableSignal } from '../signal/signal-type.js';
import { state, type SignalOptions } from '../signal/state.js';
import { untrack } from '../signal/tracking.js';
import { linkExisting, type LinkSignalsOptions } from './link-signals.js';

export interface LinkSignalOptions<S, T> extends SignalOptions<T> {
	/** Converts the source value to the linked value. `previous` is the last source/value pair, absent on the first run. */
	convert?: (source: S, previous?: { source: S; value: T }) => T;
	/** Converts a written value back to the source value. When the source is a writable signal, `set()` writes it
	 * through (the linked value then follows the source) instead of overriding locally. */
	convertBack?: (value: T) => S;
	/** Per direction, what cuts it for good (this signal stays cut; make a new one to resume). The change that
	 * triggers a cut is not propagated.
	 * - `toTarget` (source to this signal): `'source'` keeps only the initial source value; `'target'` stops following
	 *   at the first `set()` on this signal; any other signal cuts when it changes.
	 * - `toSource` (write-through to the source): `'source'` or another signal cuts when it changes by anyone but this
	 *   link; `set()` is then a local override. Needs `convertBack` and a writable source. */
	cut?: { toTarget?: 'source' | 'target' | SignalLike; toSource?: 'source' | SignalLike };
}

/** A computed that can also be written. */
export class LinkedSignal<T> extends Computed<T> implements WritableSignal<T> {
	readonly #write: (value: T) => void;
	constructor(fn: () => T, write: (value: T) => void, options: SignalOptions<T>) {
		super(fn, options);
		this.#write = write;
	}
	set(value: T): void {
		this.#write(value);
	}
	update(fn: (prev: T) => T): T {
		const next = fn(this.peek());
		this.set(next);
		return next;
	}
}
// Without the brand `isWritableSignal` (bind, attributes) rejects it: it is not a `Signal.State`.
markSignal(LinkedSignal.prototype);

/** Links a writable signal to `source`: it holds the source value (or `convert(source)`), and `set()`
 * replaces it until `source` changes, which resets it. Source changes `equals` deems equal do not reset. */
export function linkSignal<T>(source: SignalLike<T>, options?: LinkSignalOptions<T, T>): LinkedSignal<T>;
export function linkSignal<S, T>(
	source: SignalLike<S> | (() => S),
	options: LinkSignalOptions<S, T> & { convert: (source: S, previous?: { source: S; value: T }) => T },
): LinkedSignal<T>;
/** Links two existing writable signals: `target` follows `source` and the reverse (`direction`, default `'twoWay'`).
 * `convert` / `convertBack` are needed when the two hold different types. Returns `unlink()`. */
export function linkSignal<S, T = S>(
	source: WritableSignal<S>,
	target: WritableSignal<T>,
	options?: LinkSignalsOptions<S, T>,
): () => void;
export function linkSignal(
	source: SignalLike<unknown> | (() => unknown),
	second: unknown = {},
	third?: LinkSignalsOptions<unknown, unknown>,
): LinkedSignal<unknown> | (() => void) {
	// An options object is never a signal, so a writable second argument selects the two-signal form.
	if (isWritableSignal(second)) return linkExisting(source as WritableSignal, second, third);
	return linkDerived(source, second as LinkSignalOptions<unknown, unknown>);
}

function linkDerived<S, T>(
	source: SignalLike<S> | (() => S),
	options: LinkSignalOptions<S, T>,
): LinkedSignal<T> {
	const readSource = typeof source === 'function' ? source : () => source.get();
	const { convert, convertBack, cut, ...signalOptions } = options;
	const writableSource = convertBack && typeof source !== 'function' && isWritableSignal(source) ? source : undefined;
	// The source is wrapped in a computed so its own `equals` decides when an override is dropped.
	const src = new Computed<S>(readSource);
	// Holds a manual `set()`; tagged with the source value it was made for.
	const override = state<{ source: S; value: T } | undefined>(undefined);
	let previous: { source: S; value: T } | undefined;

	const toTargetRef = cut?.toTarget;
	const cutOnSet = toTargetRef === 'target';
	const cutTargetSignal = toTargetRef === 'source' ? src : toTargetRef === 'target' ? undefined : toTargetRef;
	const cutSourceSignal = cut?.toSource === 'source' ? src : cut?.toSource;
	let targetCut = false;
	let targetBaseline: unknown;
	let targetStarted = false;
	let sourceCut = false;
	let sourceBaseline: unknown = cutSourceSignal && peekSignal(cutSourceSignal);

	const node = new LinkedSignal<T>(
		() => {
			// A cut link no longer reads the source: only a later `set()` moves it.
			if (targetCut) return override.get()?.value ?? previous!.value;
			const s = src.get();
			const o = override.get();
			if (cutTargetSignal) {
				const c = cutTargetSignal.get();
				if (targetStarted && !Object.is(c, targetBaseline)) {
					targetCut = true;
					return o?.value ?? previous!.value;
				}
				targetBaseline = c;
				targetStarted = true;
			}
			let value: T;
			if (o && Object.is(o.source, s)) {
				value = o.value;
			} else {
				value = convert ? untrack(() => convert(s, previous)) : (s as unknown as T);
			}
			previous = { source: s, value };
			return value;
		},
		value => {
			if (cutOnSet) targetCut = true;
			if (writableSource && !sourceCut) {
				if (cutSourceSignal && !Object.is(peekSignal(cutSourceSignal), sourceBaseline)) {
					sourceCut = true;
				} else {
					(writableSource as WritableSignal<S>).set(convertBack!(value));
					if (cutSourceSignal) sourceBaseline = peekSignal(cutSourceSignal);
					// Without a cut-on-set the source write moves this signal by itself; with one, it must hold the value.
					if (!cutOnSet) return;
				}
			}
			override.set({ source: src.peek(), value });
		},
		signalOptions,
	);
	return node;
}
