// Keeps two existing writable signals in sync. Public entry is the `linkSignal(source, target)` overload in `./linked.ts`.

import { DEV } from '../../dev/flag.js';
import { effect } from '../effect/effect.js';
import { peekSignal, type SignalLike, type WritableSignal } from '../signal/signal-type.js';
import { untrack } from '../signal/tracking.js';

/** Options shared by both forms of `linkSignal`. "Target" is the second signal, or the returned `LinkedSignal`. */
export interface LinkBaseOptions<S, T> {
	/** Also write the target back to the source. Default `false`: source → target only. In the derived form this means
	 * `set()` writes through to the source (needs a writable source signal); otherwise `set()` is a local override. */
	twoWay?: boolean;
	/** Target value → source value. Needs `twoWay`; required with it when `S` is not `T`. */
	convertBack?: (target: T) => S;
	/** Per direction, what cuts it for good (until a new `linkSignal` call). `toSource` only applies with `twoWay`.
	 * The cut is decided before the write, so the change that triggers it is not propagated, and writes made by the
	 * link itself never count as a change of the cut signal.
	 * - `toTarget: 'source'`: only the initial source value reaches the target.
	 * - `toTarget: 'target'`: the first manual `set()` on the target stops the source from writing it.
	 * - `toSource: 'target'` (derived form only, there the target is the linked signal): only the first `set()` reaches the source.
	 * - Any other signal cuts when it changes. */
	cut?: { toTarget?: CutRef; toSource?: CutRef };
}

export interface LinkSignalsOptions<S = unknown, T = S> extends LinkBaseOptions<S, T> {
	/** Source value → target value. Required when `S` is not `T`. */
	convert?: (source: S) => T;
}

/** What cuts a direction: `'source'` / `'target'` name the two linked sides, or pass any other signal. */
export type CutRef = 'source' | 'target' | SignalLike;

/** DEV: `convertBack` / `cut.toSource` configure the target → source direction, which only runs with `twoWay`; without
 * it they would be silently ignored, which is almost certainly a mistake.
 * @internal Shared by both forms of `linkSignal`. */
export function assertTwoWayOptions(options: { twoWay?: boolean; convertBack?: unknown; cut?: { toSource?: unknown } }): void {
	if (DEV && !options.twoWay && (options.convertBack !== undefined || options.cut?.toSource !== undefined)) {
		throw new Error('linkSignal: `convertBack` and `cut.toSource` need `twoWay: true`.');
	}
}

/** @internal Makes `target` follow `source`, and with `options.twoWay` the reverse too.
 * `source` wins the initial sync and a same-tick conflict. Writes are `Object.is`-checked by the signals themselves,
 * which is what stops a two-way ping-pong.
 * Returns `unlink()`; the link otherwise lives until either signal is gone, so call it when the owner goes away. */
export function linkExisting<S, T>(
	source: WritableSignal<S>,
	target: WritableSignal<T>,
	options: LinkSignalsOptions<S, T> = {},
): () => void {
	assertTwoWayOptions(options);
	const { twoWay = false, convert, convertBack, cut } = options;
	const toTarget = convert ?? (identity as (s: S) => T);
	const toSource = convertBack ?? (identity as (t: T) => S);
	const resolve = (ref: CutRef | undefined): SignalLike | undefined =>
		ref === 'source' ? source : ref === 'target' ? target : ref;
	const stops: Array<() => void> = [];
	// Source is linked first so that, if both changed in the same tick, the source value wins.
	stops.push(pipe(source, target, toTarget, s => Object.is(toSource(peekSignal(target)), s), resolve(cut?.toTarget)));
	if (twoWay) {
		stops.push(pipe(target, source, toSource, t => Object.is(toTarget(peekSignal(source)), t), resolve(cut?.toSource)));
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
