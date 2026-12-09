import type { SignalLike } from './signal-type.js';

/** What `pipe` needs from an operator's result: readable, and able to stop. A `toSignal()` result is one. */
export interface PipeStage extends SignalLike<any> {
	dispose(): void;
}
/** The last stage plus every stage in order. Stage types are the operators' own return types. */
export type Piped<Stages extends readonly PipeStage[], Last extends PipeStage> = Last & { readonly stages: Stages };
type Op<In, R> = (source: In) => R;
type Stage = PipeStage;

/** `pipe` with the source fixed: the `.pipe` method of `State` and `Computed`. */
export interface PipeFrom<S> {
	<R1 extends Stage>(o1: Op<S, R1>): Piped<[R1], R1>;
	<R1 extends Stage, R2 extends Stage>(o1: Op<S, R1>, o2: Op<R1, R2>): Piped<[R1, R2], R2>;
	<R1 extends Stage, R2 extends Stage, R3 extends Stage>(
		o1: Op<S, R1>, o2: Op<R1, R2>, o3: Op<R2, R3>,
	): Piped<[R1, R2, R3], R3>;
	<R1 extends Stage, R2 extends Stage, R3 extends Stage, R4 extends Stage>(
		o1: Op<S, R1>, o2: Op<R1, R2>, o3: Op<R2, R3>, o4: Op<R3, R4>,
	): Piped<[R1, R2, R3, R4], R4>;
	<R1 extends Stage, R2 extends Stage, R3 extends Stage, R4 extends Stage, R5 extends Stage>(
		o1: Op<S, R1>, o2: Op<R1, R2>, o3: Op<R2, R3>, o4: Op<R3, R4>, o5: Op<R4, R5>,
	): Piped<[R1, R2, R3, R4, R5], R5>;
	<R1 extends Stage, R2 extends Stage, R3 extends Stage, R4 extends Stage, R5 extends Stage, R6 extends Stage>(
		o1: Op<S, R1>, o2: Op<R1, R2>, o3: Op<R2, R3>, o4: Op<R3, R4>, o5: Op<R4, R5>, o6: Op<R5, R6>,
	): Piped<[R1, R2, R3, R4, R5, R6], R6>;
	<
		R1 extends Stage, R2 extends Stage, R3 extends Stage, R4 extends Stage, R5 extends Stage, R6 extends Stage,
		R7 extends Stage,
	>(
		o1: Op<S, R1>, o2: Op<R1, R2>, o3: Op<R2, R3>, o4: Op<R3, R4>, o5: Op<R4, R5>, o6: Op<R5, R6>, o7: Op<R6, R7>,
	): Piped<[R1, R2, R3, R4, R5, R6, R7], R7>;
	<
		R1 extends Stage, R2 extends Stage, R3 extends Stage, R4 extends Stage, R5 extends Stage, R6 extends Stage,
		R7 extends Stage, R8 extends Stage,
	>(
		o1: Op<S, R1>, o2: Op<R1, R2>, o3: Op<R2, R3>, o4: Op<R3, R4>, o5: Op<R4, R5>, o6: Op<R5, R6>, o7: Op<R6, R7>,
		o8: Op<R7, R8>,
	): Piped<[R1, R2, R3, R4, R5, R6, R7, R8], R8>;
	// Needs 9+ operators so a mistyped shorter chain can never fall through to this untyped form.
	(
		o1: Op<S, any>, o2: Op<any, any>, o3: Op<any, any>, o4: Op<any, any>, o5: Op<any, any>, o6: Op<any, any>,
		o7: Op<any, any>, o8: Op<any, any>, o9: Op<any, any>, ...rest: Array<Op<any, any>>
	): Piped<Stage[], Stage>;
}

/**
 * Runs `source` through operators, one signal per stage. Each operator is `(previousStage) => nextStage`; a stage
 * is anything readable with a `dispose()`, such as a `toSignal()` result. Returns the last stage; `.stages` lists every
 * stage in order, typed per position, so a middle one can be read, `peek()`ed or `check`ed.
 *
 * `dispose()` on the returned signal disposes every stage, last first. A stage's own `dispose()` (from `.stages[i]`,
 * except the last) stops only that stage and freezes it at its last value. If an operator throws while the chain is
 * built, the stages already made are disposed first. `State` and `Computed` have the same call as a method,
 * `state(0).pipe(...ops)`; that makes a separate chain, so disposing it leaves the source alone.
 *
 * Call outside a reactive context. At least one operator is required. Stage types are tracked up to 8 operators;
 * 9 or more compile but `.stages` and the result are untyped.
 *
 * @example
 * const s = pipe(query, previous(), debounced(300));
 * s.stages[0].peek(); // the `previous()` stage
 * onCleanup(s.dispose);
 */
export interface PipeFn {
	<S extends SignalLike<any>, R1 extends Stage>(source: S, o1: Op<S, R1>): Piped<[R1], R1>;
	<S extends SignalLike<any>, R1 extends Stage, R2 extends Stage>(
		source: S, o1: Op<S, R1>, o2: Op<R1, R2>,
	): Piped<[R1, R2], R2>;
	<S extends SignalLike<any>, R1 extends Stage, R2 extends Stage, R3 extends Stage>(
		source: S, o1: Op<S, R1>, o2: Op<R1, R2>, o3: Op<R2, R3>,
	): Piped<[R1, R2, R3], R3>;
	<S extends SignalLike<any>, R1 extends Stage, R2 extends Stage, R3 extends Stage, R4 extends Stage>(
		source: S, o1: Op<S, R1>, o2: Op<R1, R2>, o3: Op<R2, R3>, o4: Op<R3, R4>,
	): Piped<[R1, R2, R3, R4], R4>;
	<S extends SignalLike<any>, R1 extends Stage, R2 extends Stage, R3 extends Stage, R4 extends Stage, R5 extends Stage>(
		source: S, o1: Op<S, R1>, o2: Op<R1, R2>, o3: Op<R2, R3>, o4: Op<R3, R4>, o5: Op<R4, R5>,
	): Piped<[R1, R2, R3, R4, R5], R5>;
	<
		S extends SignalLike<any>, R1 extends Stage, R2 extends Stage, R3 extends Stage, R4 extends Stage,
		R5 extends Stage, R6 extends Stage,
	>(
		source: S, o1: Op<S, R1>, o2: Op<R1, R2>, o3: Op<R2, R3>, o4: Op<R3, R4>, o5: Op<R4, R5>, o6: Op<R5, R6>,
	): Piped<[R1, R2, R3, R4, R5, R6], R6>;
	<
		S extends SignalLike<any>, R1 extends Stage, R2 extends Stage, R3 extends Stage, R4 extends Stage,
		R5 extends Stage, R6 extends Stage, R7 extends Stage,
	>(
		source: S, o1: Op<S, R1>, o2: Op<R1, R2>, o3: Op<R2, R3>, o4: Op<R3, R4>, o5: Op<R4, R5>, o6: Op<R5, R6>,
		o7: Op<R6, R7>,
	): Piped<[R1, R2, R3, R4, R5, R6, R7], R7>;
	<
		S extends SignalLike<any>, R1 extends Stage, R2 extends Stage, R3 extends Stage, R4 extends Stage,
		R5 extends Stage, R6 extends Stage, R7 extends Stage, R8 extends Stage,
	>(
		source: S, o1: Op<S, R1>, o2: Op<R1, R2>, o3: Op<R2, R3>, o4: Op<R3, R4>, o5: Op<R4, R5>, o6: Op<R5, R6>,
		o7: Op<R6, R7>, o8: Op<R7, R8>,
	): Piped<[R1, R2, R3, R4, R5, R6, R7, R8], R8>;
	(
		source: SignalLike<any>,
		o1: Op<any, any>, o2: Op<any, any>, o3: Op<any, any>, o4: Op<any, any>, o5: Op<any, any>, o6: Op<any, any>,
		o7: Op<any, any>, o8: Op<any, any>, o9: Op<any, any>, ...rest: Array<Op<any, any>>
	): Piped<Stage[], Stage>;
}

export const pipe: PipeFn = ((source: SignalLike<any>, ...ops: Array<Op<any, Stage>>): unknown => {
	if (ops.length === 0) throw new TypeError('pipe(): needs at least one operator');
	const stages: Stage[] = [];
	let upstream: SignalLike<any> = source;
	try {
		for (const op of ops) {
			const stage = op(upstream);
			stages.push(stage);
			upstream = stage;
		}
	} catch (error) {
		for (let i = stages.length - 1; i >= 0; i--) stages[i].dispose();
		throw error;
	}
	// Read before the last stage's `dispose` is replaced below.
	const disposers = stages.map(stage => stage.dispose);
	return Object.assign(stages[stages.length - 1], {
		stages,
		dispose: (): void => {
			for (let i = disposers.length - 1; i >= 0; i--) disposers[i]();
		},
	});
}) as PipeFn;

/** Installs the `.pipe` method on a node class, so `state.pipe(...)` is `pipe(state, ...)`. */
export function installPipe(prototype: object): void {
	Object.defineProperty(prototype, 'pipe', {
		value: function (this: SignalLike<any>, ...ops: Array<Op<any, any>>): unknown {
			return (pipe as (source: SignalLike<any>, ...ops: Array<Op<any, any>>) => unknown)(this, ...ops);
		},
		writable: true,
		configurable: true,
	});
}
