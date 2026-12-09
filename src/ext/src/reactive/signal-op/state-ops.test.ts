import { state } from '@std-ui/core';
import { describe, expect, it } from 'vitest';
import { latch } from './latch.js';
import { pairwise, previous } from './previous.js';
import { pipe } from '@std-ui/core';
import { sample } from './sample.js';
import { scan } from './scan.js';

const flush = (): Promise<void> => new Promise(resolve => queueMicrotask(() => queueMicrotask(resolve)));

describe('previous / pairwise', () => {
	it('lags one change behind', async () => {
		const src = state(1);
		const p = pipe(src, previous());
		expect(p.get()).toBeUndefined();
		src.set(2);
		await flush();
		expect(p.get()).toBe(1);
		src.set(3);
		await flush();
		expect(p.get()).toBe(2);
		p.dispose();
	});

	it('uses initialValue before the first change', () => {
		const p = pipe(state(1), previous({ initialValue: 0 }));
		expect(p.get()).toBe(0);
		p.dispose();
	});

	it('pairs previous and current', async () => {
		const src = state('a');
		const p = pipe(src, pairwise());
		src.set('b');
		await flush();
		expect(p.get()).toEqual(['a', 'b']);
		p.dispose();
	});
});

describe('scan', () => {
	it('folds the current value and each change', async () => {
		const src = state(1);
		const sum = pipe(src, scan((acc: number, v: number) => acc + v, 10));
		expect(sum.get()).toBe(11);
		src.set(5);
		await flush();
		expect(sum.get()).toBe(16);
		sum.dispose();
	});

	it('puts the signal in error when the reducer throws', async () => {
		const src = state(1);
		const s = pipe(src, scan((_acc: number, v: number) => { if (v > 1) throw new Error('boom'); return v; }, 0));
		expect(s.get()).toBe(1);
		src.set(2);
		await flush();
		expect(() => s.get()).toThrow('boom');
	});
});

describe('latch', () => {
	it('keeps the last value that passed', async () => {
		const src = state<number | null>(1);
		const l = pipe(src, latch((v: number | null): v is number => v !== null));
		expect(l.get()).toBe(1);
		src.set(null);
		await flush();
		expect(l.get()).toBe(1);
		src.set(4);
		await flush();
		expect(l.get()).toBe(4);
		l.dispose();
	});

	it('holds initialValue until one passes', () => {
		const l = pipe(state(0), latch((v: number) => v > 0, { initialValue: -1 }));
		expect(l.get()).toBe(-1);
		l.dispose();
	});
});

describe('sample', () => {
	it('updates only when the trigger changes', async () => {
		const src = state('a');
		const trigger = state(0);
		const s = pipe(src, sample(trigger));
		expect(s.get()).toBe('a');
		src.set('b');
		await flush();
		expect(s.get()).toBe('a');
		trigger.set(1);
		await flush();
		expect(s.get()).toBe('b');
		s.dispose();
	});
});
