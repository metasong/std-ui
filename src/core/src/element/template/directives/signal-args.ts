// --- Signal arguments: lets a directive be written as if its arguments were plain values. ----------
//
// A `ResolvingDirective` may be given signals where it takes values:
//
//   classMap({ active: this.isActive })   // a signal inside the map
//   classMap(this.classes)                // a signal holding the map
//   unsafeHtml(this.markup)               // a signal holding the string
//   myDirective(raw(this.source))         // the signal itself, not its value
//
// `DirectiveSlot` resolves them (see `directive.ts`) and calls `update()` with plain values, again whenever a
// signal changes. This file is the one place that knows where signals may sit among the arguments.
import { DEPTH_ALL, isSignalLike, peekSignal, type DepthOptions, type SignalLike } from '../../../reactive/signal/index.js';
import { RawValue } from '../parts/raw-value.js';
import type { SignalSchema } from '../parts/signal-binding.js';

type Entry<T> = T | SignalLike<T>;

/** One level inside a plain record or array: each entry may be a signal. Anything else cannot be walked. */
type Shallow<T> = T extends readonly (infer E)[]
	? readonly Entry<E>[]
	: T extends (...args: never[]) => unknown
		? never
		: T extends object
			? { readonly [K in keyof T]: Entry<T[K]> }
			: never;

/** What a signal-aware directive accepts where its `update()` takes a `T`: the value, a signal of it, (for a
 *  record or array) one whose entries are signals, or `raw(x)` to hand `x` over without following it. */
export type Reactive<T> = T | SignalLike<T> | Shallow<T> | RawValue;

/** `update()`'s trailing parameters, each made `Reactive`. */
export type ReactiveArgs<A extends readonly unknown[]> = { [I in keyof A]: Reactive<A[I]> };

/** A record or array the directive may look inside. Class instances (templates, nodes, ...) are values, not containers. */
function isContainer(value: unknown): value is Record<string, unknown> | unknown[] {
	if (typeof value !== 'object' || value === null) return false;
	if (Array.isArray(value)) return true;
	const proto = Object.getPrototypeOf(value);
	return proto === Object.prototype || proto === null;
}

const isSignal = (value: unknown): value is SignalLike<unknown> =>
	(typeof value === 'object' || typeof value === 'function') && value !== null && isSignalLike(value);

/** What an argument or container entry becomes: a signal is read, `raw(x)` is `x`, anything else is itself. */
function resolveValue(value: unknown, read: (signal: SignalLike<unknown>) => unknown): unknown {
	if (isSignal(value)) return read(value);
	return value instanceof RawValue ? value.value : value;
}

const needsResolving = (value: unknown): boolean => isSignal(value) || value instanceof RawValue;

/** Calls `visit(entry)` for each entry of a container, or once for `arg` itself when it is not one. */
function eachCandidate(args: readonly unknown[], visit: (candidate: unknown) => void): void {
	for (const arg of args) {
		if (isSignal(arg) || !isContainer(arg)) visit(arg);
		else for (const key in arg) visit((arg as Record<string, unknown>)[key]);
	}
}

/** Whether any argument is a signal or a plain record/array holding one. Checked on every render of a signal-aware directive. */
export function hasSignalArgs(args: readonly unknown[]): boolean {
	let found = false;
	eachCandidate(args, candidate => { if (isSignal(candidate)) found = true; });
	return found;
}

/** `container` with its entries resolved, or `container` itself (no copy) when no entry needed it. */
function resolveContainer(container: Record<string, unknown> | unknown[], read: (signal: SignalLike<unknown>) => unknown): unknown {
	if (Array.isArray(container)) return container.some(needsResolving) ? container.map(entry => resolveValue(entry, read)) : container;
	let copy: Record<string, unknown> | undefined;
	for (const key in container) {
		if (!needsResolving(container[key])) continue;
		copy ??= { ...container };
		copy[key] = resolveValue(container[key], read);
	}
	return copy ?? container;
}

type ArgsSchema = SignalSchema<readonly unknown[], readonly unknown[]>;

function makeArgsSchema(depth: DepthOptions): ArgsSchema {
	return {
		// A store node passed as an argument stands for its plain value, so a write within `depth` of it re-runs `update()`.
		depth,
		signals(args) {
			const out: SignalLike<unknown>[] = [];
			eachCandidate(args, candidate => { if (isSignal(candidate)) out.push(candidate); });
			return out;
		},
		resolve(args, read) {
			let out: unknown[] | undefined;
			for (let i = 0; i < args.length; i++) {
				const arg = args[i];
				const next = needsResolving(arg) ? resolveValue(arg, read) : isContainer(arg) ? resolveContainer(arg, read) : arg;
				if (next !== arg) (out ??= args.slice())[i] = next;
			}
			return out ?? args;
		},
	};
}

// By identity: a directive declares its `depth` once, as a static.
const schemas = new WeakMap<DepthOptions, ArgsSchema>();

/**
 * The schema `DirectiveSlot` gives `SignalBinding`. Returns `args` itself (no copy) when nothing in it needed resolving.
 * @param depth What a store node among the arguments tracks (`get(depth)`); `ResolvingDirective.depth`.
 */
export function argsSchema(depth: DepthOptions): ArgsSchema {
	let schema = schemas.get(depth);
	if (!schema) schemas.set(depth, (schema = makeArgsSchema(depth)));
	return schema;
}

/** For arguments that hold no signal: still unwraps `raw(x)`, so a directive never sees the wrapper. */
export function unwrapRawArgs(args: readonly unknown[]): readonly unknown[] {
	return argsSchema(DEPTH_ALL).resolve(args, peekSignal); // untracked read: `depth` does not matter
}
