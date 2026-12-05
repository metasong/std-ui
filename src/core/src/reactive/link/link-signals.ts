// Keeps two existing writable signals in sync. Public entry is the `linkSignal(source, target)` overload in `./linked.ts`.

import { effect } from '../effect/effect.js';
import { peekSignal, type SignalLike, type WritableSignal } from '../signal/signal-type.js';
import { untrack } from '../signal/tracking.js';

/** Which way writes flow. Default `'twoWay'`. */
export type LinkDirection = 'twoWay' | 'sourceToTarget' | 'targetToSource';

export interface LinkSignalsOptions<S = unknown, T = S> {
	direction?: LinkDirection;
	/** Source value → target value. Required when `S` is not `T` and the direction writes the target. */
	convert?: (source: S) => T;
	/** Target value → source value. Required when `S` is not `T` and the direction writes the source. */
	convertBack?: (target: T) => S;
	/** Per direction, a signal whose change cuts that direction for good (until a new `linkSignal` call).
	 * The cut is decided before the write, so the change that triggers it is not propagated.
	 * - `toTarget: source`: only the initial source value reaches the target.
	 * - `toTarget: target`: a manual `set()` on the target stops the source from writing it.
	 * Writes made by the link itself never count as a change of the cut signal. */
	cut?: { toTarget?: SignalLike; toSource?: SignalLike };
}

/** @internal Makes `target` follow `source` and/or the reverse, per `options.direction` (default two-way).
 * The side that is read first wins the initial sync: `source` for `twoWay` and `sourceToTarget`, `target` for
 * `targetToSource`. Writes are `Object.is`-checked by the signals themselves, which is what stops a two-way ping-pong.
 * Returns `unlink()`; the link otherwise lives until either signal is gone, so call it when the owner goes away. */
export function linkExisting<S, T>(
	source: WritableSignal<S>,
	target: WritableSignal<T>,
	options: LinkSignalsOptions<S, T> = {},
): () => void {
	const { direction = 'twoWay', convert, convertBack, cut } = options;
	const toTarget = convert ?? (identity as (s: S) => T);
	const toSource = convertBack ?? (identity as (t: T) => S);
	const stops: Array<() => void> = [];
	// Source is linked first so that, if both changed in the same tick, the source value wins.
	if (direction !== 'targetToSource') {
		stops.push(pipe(source, target, toTarget, s => Object.is(toSource(peekSignal(target)), s), cut?.toTarget));
	}
	if (direction !== 'sourceToTarget') {
		stops.push(pipe(target, source, toSource, t => Object.is(toTarget(peekSignal(source)), t), cut?.toSource));
	}
	return () => {
		for (const stop of stops) stop();
	};
}

const identity = (value: unknown): unknown => value;

// `isEcho`: the other side already holds the converted `from`, so writing back would only bounce a lossy conversion forever.
const pipe = <A, B>(
	from: WritableSignal<A>,
	to: WritableSignal<B>,
	fn: (value: A) => B,
	isEcho: (value: A) => boolean,
	cutSignal: SignalLike | undefined,
): (() => void) => {
	let cut = false;
	// The cut signal's value as of our last write; any other value means someone else changed it.
	let baseline: unknown;
	let started = false;
	return effect(() => {
		// Returning before any read drops the dependencies, so a cut link never re-runs.
		if (cut) return;
		const value = from.get();
		const cutValue = cutSignal?.get();
		// Untracked so the effect does not subscribe to `to` and re-run on its own write.
		untrack(() => {
			if (cutSignal && started && !Object.is(cutValue, baseline)) {
				cut = true;
				return;
			}
			if (!isEcho(value)) to.set(fn(value));
			if (cutSignal) baseline = peekSignal(cutSignal);
			started = true;
		});
	}, null, { name: 'linkSignals' });
};
