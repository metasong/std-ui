import { computed, type Computed } from '@std-ui/core';
import { sameErrors, toValidationError, type ValidationError } from '../validation/errors.js';

/**
 * The non-throwing side of a `toSignal` / `toSignalFrom` result, exposed as `sig.check`. It is the subset of
 * `check`'s members that a source can answer; `check()` finds it by this shape and merges it into the full `check`.
 */
export interface SourceCheck {
	/** `[]`, or one `customError` (original thrown value in `cause`) after the source failed. */
	errors: Computed<ValidationError[]>;
	/** True until the source's first value, error or completion (and again while `toSignalFrom` waits on a new source). */
	pending: Computed<boolean>;
	/** No errors and not pending. For readers of the raw `sig.check`; `check()` does not use it, so custom sources may omit it. */
	valid: Computed<boolean>;
}

const NONE: ValidationError[] = [];

export function createSourceCheck(failure: () => { cause: unknown } | undefined, loading: () => boolean): SourceCheck {
	const errors = computed(() => {
		const failed = failure();
		return failed ? [toValidationError(failed.cause)] : NONE;
	}, { equals: sameErrors });
	const pending = computed(loading);
	return { errors, pending, valid: computed(() => errors.get().length === 0 && !pending.get()) };
}
