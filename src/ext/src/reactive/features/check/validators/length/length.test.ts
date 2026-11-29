import { describe, expect, it } from 'vitest';
import { store } from '../../../../store/index.js';
import { flags } from '../../../../validation/flags.js';
import { check } from '../../main.js';
import { maxLength, minLength } from './main.js';

describe('length validators', () => {
	it('minLength checks strings and arrays, skipping empty values', () => {
		const v = minLength(3);
		expect(v('ab')).toEqual({ flag: flags.tooShort, message: 'At least 3 characters' });
		expect(v([1])).toMatchObject({ flag: flags.tooShort });
		expect(v('abc')).toBeNull();
		expect(v('')).toBeNull();
		expect(v(null)).toBeNull();
	});

	it('maxLength checks strings and arrays', () => {
		const v = maxLength(2, 'too long');
		expect(v('abc')).toEqual({ flag: flags.tooLong, message: 'too long' });
		expect(v([1, 2, 3])).toMatchObject({ flag: flags.tooLong });
		expect(v('ab')).toBeNull();
		expect(v(undefined)).toBeNull();
	});

	it('works together on a node', () => {
		const s = check(store({ pw: 'a' }));
		s.pw.check.validators.set([minLength<string>(3), maxLength<string>(5)]);
		expect(s.pw.check.errors.get().map((e) => e.flag)).toEqual([flags.tooShort]);
		s.pw.set('abcdef');
		expect(s.pw.check.errors.get().map((e) => e.flag)).toEqual([flags.tooLong]);
		s.pw.set('abcd');
		expect(s.pw.check.valid.own.get()).toBe(true);
	});
});
