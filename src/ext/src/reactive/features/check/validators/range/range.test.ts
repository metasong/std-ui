import { describe, expect, it } from 'vitest';
import { store } from '../../../../store/index.js';
import { flags } from '../../../../validation/flags.js';
import { check } from '../../main.js';
import { max, min } from './main.js';

describe('range validators', () => {
	it('min / max are inclusive and skip nullish values', () => {
		expect(min(1)(0)).toEqual({ flag: flags.rangeUnderflow, message: 'Must be at least 1' });
		expect(min(1)(1)).toBeNull();
		expect(max(5, 'big')(6)).toEqual({ flag: flags.rangeOverflow, message: 'big' });
		expect(max(5)(5)).toBeNull();
		expect(min(1)(null)).toBeNull();
		expect(max(5)(undefined)).toBeNull();
	});

	it('works on a node', () => {
		const s = check(store({ age: -1 }));
		s.age.check.validators.set([min<number>(0), max<number>(120)]);
		expect(s.age.check.errors.get().map((e) => e.flag)).toEqual([flags.rangeUnderflow]);
		s.age.set(121);
		expect(s.age.check.errors.get().map((e) => e.flag)).toEqual([flags.rangeOverflow]);
		s.age.set(30);
		expect(s.age.check.valid.own.get()).toBe(true);
	});
});
