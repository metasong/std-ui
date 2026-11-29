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
		expect(age.check.errors.get()).toEqual([{ flag: flags.customError, message: 'offline' }]);
		expect(age.check.valid.get()).toBe(false);
		expect(age.check.pending.get()).toBe(false);
		expect(ran).toBe(1);
	});

	it('keeps a parent store readable when a child source fails', () => {
		const { source, fail } = makeSource<number>();
		const age: any = toStore(source, { initialValue: 0 });
		const form: any = check(store({ name: 'a', age }));
		expect(form.check.valid.get()).toBe(true);
		fail('nope');
		expect(form.check.valid.get()).toBe(false);
		// The container reads its member's value, so it reports the failure too.
		expect(form.check.errors.all.get()).toContainEqual({ flag: flags.customError, message: 'nope', path: [] });
	});
});
