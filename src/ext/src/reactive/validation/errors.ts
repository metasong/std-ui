// The error shapes validation reports. Kept outside `features/check` because `toSignal` / `toStore` report
// failures in the same shape and `check` reads them back; `check()` and the validators live in `features/check`.

import { flags, type ValidityFlag } from './flags.js';

export interface ValidationError {
	/** One of the well-known `flags` (the `ValidityState` flag names), e.g. `flags.tooShort`. */
	flag: ValidityFlag;
	/** The error code from the validator. i.e. for a custom validator, it could be used to identify the error. */
	code?: number;
	message: string;
	/** The original thrown / rejected value when the error wraps one (e.g. a failed `toSignal` source). */
	cause?: unknown;
}

/** An error plus where it came from, relative to the node it was read from ([] = the node itself). */
export interface PathError extends ValidationError {
	path: (string | number)[];
}

/** Wraps a thrown value as a `customError`, keeping the original in `cause`. */
export const toValidationError = (cause: unknown): ValidationError => ({
	flag: flags.customError,
	message: cause instanceof Error ? cause.message : String(cause),
	cause,
});

/** `equals` for error lists: a recompute that yields the same errors must not notify. */
export const sameErrors = (a: ValidationError[], b: ValidationError[]): boolean =>
	a === b ||
	(a.length === b.length &&
		a.every((e, i) => e.flag === b[i].flag && e.message === b[i].message && e.cause === b[i].cause));
