import { state } from '@std-ui/core';
import { deepEqual } from '../../../../store/node.js';
import { flags } from '../../../../validation/flags.js';
import type { Validator } from '../../interface.js';
import type { ValidationError } from '../../../../validation/errors.js';

type Result = ValidationError | readonly ValidationError[] | null | undefined | void;

/** A validator whose result comes from an async check; `pending()` is true until it is known. */
export interface AsyncValidator<T> extends Validator<T> {
	/**
	 * Tracked; true while the check for the value is unknown. Without an argument it reports on the
	 * value the node last asked this validator to check (so it is `false` until the node has read
	 * it once, and follows a value change one microtask later). `node.check.pending.own` is the
	 * authoritative, immediately-updating aggregate.
	 */
	readonly pending: (value?: T) => boolean;
	/** Aborts the running check and runs it again for the current input, e.g. to retry after an error. */
	refresh(): void;
}

export interface AsyncValidatorOptions {
	/** Milliseconds to wait after the value last changed before the check starts. Default `0`. */
	debounce?: number;
	/** Maps a thrown / rejected check to errors. Default: one `customError` "Validation failed". */
	onError?: (error: unknown) => Result;
}

export interface AsyncCheckContext {
	abortSignal: AbortSignal;
}

/**
 * Creates a validator from an async check, e.g. a server round trip. Add it to `check.validators`
 * like any other. While the result for the current input is unknown the node reports `pending`
 * (and `valid` / `valid.own` are false); the validator itself reports no errors until then.
 *
 * Two forms:
 * - `asyncValidator(check, options?)`: `check(value, ctx)`.
 * - `asyncValidator(params, check, options?)`: `params(value)` is tracked, so it may read other
 *   signals; its result is what `check(params, ctx)` receives. `check` itself runs asynchronously
 *   and untracked, so read every signal in `params`.
 *
 * - The check runs once per params result (deep-equal); a newer one aborts the previous through `abortSignal`.
 * - Results for an input that is no longer current are ignored.
 * - Only the latest input is cached: going back to an earlier value checks it again.
 */
export function asyncValidator<T = unknown>(
	check: (value: T, ctx: AsyncCheckContext) => Promise<Result>,
	options?: AsyncValidatorOptions,
): AsyncValidator<T>;
export function asyncValidator<T, P>(
	params: (value: T) => P,
	check: (params: P, ctx: AsyncCheckContext) => Promise<Result>,
	options?: AsyncValidatorOptions,
): AsyncValidator<T>;
export function asyncValidator(
	first: (...args: never[]) => unknown,
	second?: unknown,
	third?: AsyncValidatorOptions,
): AsyncValidator<unknown> {
	const split = typeof second === 'function';
	const options = ((split ? third : second) ?? {}) as AsyncValidatorOptions;
	const { debounce = 0, onError } = options;
	const params = (split ? first : (v: unknown) => v) as (value: unknown) => unknown;
	const check = (split ? second : first) as (p: unknown, ctx: AsyncCheckContext) => Promise<Result>;

	type Key = { p: unknown };
	const sameKey = (a: Key, b: Key) => deepEqual(a.p, b.p);
	// Tracked read: `params` runs inside the node's computed, so its signals become dependencies.
	const keyOf = (value: unknown): Key => ({ p: params(value) });

	const settled = state<{ key: Key; errors: ValidationError[] } | null>(null);
	const wanted = state<Key | null>(null); // key last requested, for argument-less `pending()`
	// Read by the validator so refresh() makes the node's computed re-run and call ensure() again.
	const version = state(0);
	let requested: Key | null = null;
	let timer: ReturnType<typeof setTimeout> | undefined;
	let controller: AbortController | undefined;

	const toList = (r: Result): ValidationError[] => (!r ? [] : Array.isArray(r) ? [...(r as ValidationError[])] : [r as ValidationError]);

	// Called from inside computeds, so it must not write signals: the work is deferred to a timer.
	const ensure = (key: Key) => {
		if (requested && sameKey(requested, key)) return;
		const mine = (requested = key);
		queueMicrotask(() => requested === mine && wanted.set(key));
		clearTimeout(timer);
		controller?.abort();
		controller = undefined;
		timer = setTimeout(async () => {
			const c = (controller = new AbortController());
			let errors: ValidationError[];
			try {
				errors = toList(await check(key.p, { abortSignal: c.signal }));
			} catch (e) {
				if (c.signal.aborted) return;
				errors = toList(onError ? onError(e) : { flag: flags.customError, message: 'Validation failed' });
			}
			if (requested === mine && !c.signal.aborted) settled.set({ key, errors });
		}, debounce);
	};

	const isSettledFor = (key: Key) => {
		const s = settled.get();
		return !!s && sameKey(s.key, key);
	};

	const validator = ((value: unknown) => {
		version.get();
		const key = keyOf(value);
		ensure(key);
		const s = settled.get();
		return s && sameKey(s.key, key) ? s.errors : null;
	}) as AsyncValidator<unknown>;
	(validator as { pending: (value?: unknown) => boolean }).pending = (...args: [unknown?]) => {
		if (args.length && args[0] !== undefined) {
			version.get();
			const key = keyOf(args[0]);
			ensure(key);
			return !isSettledFor(key);
		}
		// No value given: use the key the node last asked this validator to check.
		const w = wanted.get();
		return !!w && !isSettledFor(w);
	};
	(validator as { refresh: () => void }).refresh = () => {
		clearTimeout(timer);
		controller?.abort();
		controller = undefined;
		requested = null;
		settled.set(null);
		version.update(v => v + 1);
	};
	return validator;
}
