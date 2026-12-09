import { state } from '@std-ui/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toSignal } from '../to-signal/to-signal.js';
import { debounced } from './debounced.js';
import { delayed } from './delayed.js';
import { fromInterval } from './from-interval.js';
import { pipe } from '@std-ui/core';
import { throttled } from './throttled.js';

// Effect re-runs are microtask-batched; fake timers leave microtasks alone.
const flush = (): Promise<void> => new Promise(resolve => queueMicrotask(() => queueMicrotask(resolve)));

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

describe('debounced', () => {
	it('starts at the current value and settles after the last change', async () => {
		const src = state(1);
		const d = pipe(src, debounced(100));
		expect(d.get()).toBe(1);
		src.set(2);
		await flush();
		vi.advanceTimersByTime(60);
		src.set(3);
		await flush();
		vi.advanceTimersByTime(60);
		expect(d.get()).toBe(1);
		vi.advanceTimersByTime(40);
		expect(d.get()).toBe(3);
		d.dispose();
	});

	it('cancels the pending update on dispose', async () => {
		const src = state(1);
		const d = pipe(src, debounced(100));
		src.set(2);
		await flush();
		d.dispose();
		vi.advanceTimersByTime(200);
		expect(d.get()).toBe(1);
	});
});

describe('throttled', () => {
	it('passes the leading change and collapses the rest into one trailing update', async () => {
		const src = state(0);
		const t = pipe(src, throttled(100));
		vi.advanceTimersByTime(100);
		src.set(1);
		await flush();
		expect(t.get()).toBe(1);
		src.set(2);
		await flush();
		src.set(3);
		await flush();
		expect(t.get()).toBe(1);
		vi.advanceTimersByTime(100);
		expect(t.get()).toBe(3);
		t.dispose();
	});
});

describe('delayed', () => {
	it('shows every change later, in order', async () => {
		const src = state('a');
		const d = pipe(src, delayed(50));
		src.set('b');
		await flush();
		vi.advanceTimersByTime(20);
		src.set('c');
		await flush();
		expect(d.get()).toBe('a');
		vi.advanceTimersByTime(30);
		expect(d.get()).toBe('b');
		vi.advanceTimersByTime(20);
		expect(d.get()).toBe('c');
		d.dispose();
	});
});

describe('fromInterval', () => {
	it('counts ticks and stops on dispose', () => {
		const s = toSignal(fromInterval(10), { initialValue: -1 });
		vi.advanceTimersByTime(30);
		expect(s.get()).toBe(2);
		s.dispose();
		vi.advanceTimersByTime(30);
		expect(s.get()).toBe(2);
	});
});

