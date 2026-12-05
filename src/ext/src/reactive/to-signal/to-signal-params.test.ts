import { describe, expect, it } from 'vitest';
import { effect, state } from '@std-ui/core';
import { flushEffects } from '../../../../core/src/reactive/effect/test-helpers.js';
import { toSignal } from './to-signal.js';
import type { PartialObserver, Subscribable } from './types.js';

function makeSource<T>() {
	let observer: PartialObserver<T> = {};
	let unsubscribed = false;
	const source: Subscribable<T> = {
		subscribe(o) {
			observer = o;
			return { unsubscribe: () => { unsubscribed = true; } };
		},
	};
	return { source, emit: (v: T) => observer.next?.(v), isUnsubscribed: () => unsubscribed };
}

describe('toSignal(params, source)', () => {
	it('subscribes to the source result and tracks values', () => {
		const a = makeSource<number>();
		const s = toSignal(() => 1, () => a.source, { initialValue: 0 });
		a.emit(4);
		expect(s.get()).toBe(4);
	});

	it('pending is true while a source waits for its first value, again after params change', async () => {
		const id = state(1);
		const sources = new Map<number, ReturnType<typeof makeSource<number>>>();
		const s = toSignal(() => id.get(), n => {
			const src = makeSource<number>();
			sources.set(n, src);
			return src.source;
		});
		expect(s.check.pending.get()).toBe(true);
		sources.get(1)!.emit(1);
		expect(s.check.pending.get()).toBe(false);

		id.set(2);
		await flushEffects();
		expect(s.check.pending.get()).toBe(true);
		sources.get(2)!.emit(2);
		expect(s.check.pending.get()).toBe(false);
	});

	it('errors reports a failed params without throwing', () => {
		const s = toSignal(() => { throw new Error('params'); }, () => Promise.resolve(1));
		expect(s.check.errors.get()).toMatchObject([{ message: 'params' }]);
		expect(s.check.pending.get()).toBe(false);
	});

	it('re-subscribes when signals read in params change, keeping the last value', async () => {
		const id = state(1);
		const sources = new Map<number, ReturnType<typeof makeSource<string>>>();
		const s = toSignal(() => id.get(), n => {
			const src = makeSource<string>();
			sources.set(n, src);
			return src.source;
		}, { initialValue: '' });
		sources.get(1)!.emit('one');
		expect(s.get()).toBe('one');

		id.set(2);
		await flushEffects();
		expect(sources.get(1)!.isUnsubscribed()).toBe(true);
		expect(s.get()).toBe('one'); // stale until the new source emits
		sources.get(2)!.emit('two');
		expect(s.get()).toBe('two');
	});

	it('ignores late values from a superseded source', async () => {
		const id = state(1);
		const made: ReturnType<typeof makeSource<number>>[] = [];
		const s = toSignal(() => id.get(), () => {
			const src = makeSource<number>();
			made.push(src);
			return src.source;
		});
		id.set(2);
		await flushEffects();
		made[0].emit(99);
		expect(s.get()).toBeUndefined();
	});

	it('supports null params (no source) and promises', async () => {
		const id = state<number | null>(null);
		const s = toSignal(() => id.get(), n => Promise.resolve(n * 2), { initialValue: -1 });
		expect(s.get()).toBe(-1);
		id.set(5);
		await flushEffects();
		await flushEffects();
		expect(s.get()).toBe(10);
	});

	it('a params error is thrown on read and cleared on re-run', async () => {
		const id = state(0);
		const s = toSignal(() => {
			if (id.get() === 0) throw new Error('nope');
			return id.get();
		}, n => Promise.resolve(n), { initialValue: 0 });
		expect(() => s.get()).toThrow('nope');
		id.set(3);
		await flushEffects();
		await flushEffects();
		expect(s.get()).toBe(3);
	});

	it('does not track signals read in source', async () => {
		const id = state(1);
		const other = state(10);
		let calls = 0;
		toSignal(() => id.get(), async n => {
			calls++;
			return n + other.get();
		});
		await flushEffects();
		other.set(20);
		await flushEffects();
		expect(calls).toBe(1);
	});

	it('aborts the previous source when params change and on dispose', async () => {
		const id = state(1);
		const signals: AbortSignal[] = [];
		const s = toSignal(() => id.get(), (_, { abortSignal }) => {
			signals.push(abortSignal);
			return new Promise<number>(() => {});
		});
		id.set(2);
		await flushEffects();
		expect(signals[0].aborted).toBe(true);
		expect(signals[1].aborted).toBe(false);
		s.dispose();
		expect(signals[1].aborted).toBe(true);
	});

	it('refresh() aborts and re-runs source with the same params, keeping the last value', async () => {
		const signals: AbortSignal[] = [];
		let n = 0;
		const s = toSignal(() => 'k', (_, { abortSignal }) => {
			signals.push(abortSignal);
			return Promise.resolve(++n);
		}, { initialValue: 0 });
		await flushEffects();
		await flushEffects();
		expect(s.get()).toBe(1);

		s.refresh();
		await flushEffects();
		await flushEffects();
		expect(signals[0].aborted).toBe(true);
		expect(s.get()).toBe(2);
		expect(signals).toHaveLength(2);
	});

	it('refresh() after dispose() does nothing', async () => {
		let calls = 0;
		const s = toSignal(() => 1, () => { calls++; return Promise.resolve(1); });
		s.dispose();
		s.refresh();
		await flushEffects();
		expect(calls).toBe(1);
	});

	it('notifies effects and dispose() stops everything', async () => {
		const id = state(1);
		const made: ReturnType<typeof makeSource<number>>[] = [];
		const s = toSignal(() => id.get(), () => {
			const src = makeSource<number>();
			made.push(src);
			return src.source;
		}, { initialValue: 0 });
		const seen: number[] = [];
		const stop = effect(() => { seen.push(s.get()); });
		made[0].emit(1);
		await flushEffects();
		expect(seen).toEqual([0, 1]);

		s.dispose();
		expect(made[0].isUnsubscribed()).toBe(true);
		id.set(2);
		await flushEffects();
		expect(made).toHaveLength(1);
		stop();
	});

	it('throws inside a reactive context and registers onCleanup', () => {
		expect(() => effect(() => { toSignal(() => null, () => Promise.resolve(1)); })).toThrow(/toSignal\(\) must not run/);
		let registered: (() => void) | undefined;
		const a = makeSource<number>();
		toSignal(() => 1, () => a.source, { onCleanup: fn => (registered = fn) });
		registered?.();
		expect(a.isUnsubscribed()).toBe(true);
	});
});
