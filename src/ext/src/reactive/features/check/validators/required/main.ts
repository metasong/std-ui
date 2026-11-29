import type { Validator } from '../../interface.js';
import { flags } from '../../../../validation/flags.js';
import { flagged } from '../flagged.js';

/** Fails for `null`, `undefined`, `''` and `[]`. Everything else (`0`, `false`, `' '`) counts as filled. */
export function required<T = unknown>(message = 'Required'): Validator<T> & { readonly flag: typeof flags.valueMissing } {
	return flagged((value) => {
		const empty =
			value === null ||
			value === undefined ||
			(typeof value === 'string' && value === '') ||
			(Array.isArray(value) && value.length === 0);
		return empty ? { flag: flags.valueMissing, message } : null;
	}, flags.valueMissing);
}
