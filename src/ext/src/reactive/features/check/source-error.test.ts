import { describe, expect, it } from 'vitest';
import { store } from '../../store/index.js';
import { toStore } from '../../store/to-store.js';
import type { PartialObserver, Subscribable } from '../../to-signal/types.js';
import { check, flags } from './index.js';

function makeSource<T>() {
	let observer: PartialObserver<T> = {};
	const source: Subscribable<T> = {
		subscribe(o) {
			observer = o;
			return { unsubscribe() {} };
		},
	};
	return { source, emit: (v: T) => observer.next?.(v), fail: (e: unknown) => observer.error?.(e) };
}

describe('check: failed toStore source', () => {
	it('reports the source error instead of throwing, and skips validators', () => {
		const { source, emit, fail } = makeSource<number>();
		const age = check(toStore(source, { initialValue: 0 }));
		let ran = 0;
		age.check.validators.set([() => { ran++; return null; }]);
		emit(5);
		expect(age.check.valid.get()).toBe(true);
		expect(ran).toBe(1);

		fail(new Error('offline'));
		expect(age.check.errors.get()).toMatchObject([{ flag: flags.customError, message: 'offline' }]);
		expect(age.check.valid.get()).toBe(false);
		expect(age.check.pending.get()).toBe(false);
		expect(ran).toBe(1);
	});

	it('sig.check.errors is readable before and after check(), merged with validators afterwards', () => {
		const { source, emit, fail } = makeSource<number>();
		const age: any = toStore(source, { initialValue: 0 });
		const raw = age.check;
		expect(raw.errors.get()).toEqual([]);

		check(age);
		age.check.validators.set([(v: number) => (v < 18 ? { flag: flags.rangeUnderflow, message: 'young' } : null)]);
		emit(5);
		expect(age.check.errors.get()).toMatchObject([{ flag: flags.rangeUnderflow }]);

		fail(new Error('down'));
		expect(raw.errors.get()).toMatchObject([{ message: 'down' }]); // earlier reference stays source-only
		expect(age.check.errors.get()).toMatchObject([{ message: 'down' }]);
		check(age); // applying twice must not read the built check as a source
		expect(age.check.valid.get()).toBe(false);
	});

	it('does not mistake a store member called check for a source', () => {
		const form: any = check(store({ check: { errors: [], pending: true } }) as any);
		expect(form.check.pending.get()).toBe(false);
	});

	it('keeps a parent store readable when a child source fails', () => {
		const { source, emit, fail } = makeSource<number>();
		const age = toStore(source, { initialValue: 0 });
		const form = check(store({ name: 'a', age })); // also guards the types: a read-only node member must not break `store()`
		expect(form.check.pending.get()).toBe(true);
		emit(1);
		expect(form.check.pending.get()).toBe(false);
		expect(form.check.valid.get()).toBe(true);
		fail('nope');
		expect(form.check.valid.get()).toBe(false);
		// The member reports itself; the container reads its value, so it reports the failure too.
		expect(form.check.errors.all.get()).toMatchObject([
			{ flag: flags.customError, message: 'nope', path: ['age'] },
			{ flag: flags.customError, message: 'nope', path: [] },
		]);
	});
});
