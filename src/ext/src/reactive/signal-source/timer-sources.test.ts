import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fromInterval } from './from-interval.js';
import { fromMediaQuery } from './from-media-query.js';
import { fromTimeout } from './from-timeout.js';

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('fromTimeout', () => {
	it('flips to true after ms', () => {
		const s = fromTimeout(10);
		expect(s.get()).toBe(false);
		vi.advanceTimersByTime(10);
		expect(s.get()).toBe(true);
		s.dispose();
	});

	it('cancels on dispose', () => {
		const s = fromTimeout(10);
		s.dispose();
		vi.advanceTimersByTime(10);
		expect(s.get()).toBe(false);
	});

	it('restarts on refresh', async () => {
		const s = fromTimeout(10);
		vi.advanceTimersByTime(10);
		expect(s.get()).toBe(true);
		s.refresh();
		await vi.advanceTimersByTimeAsync(0);
		expect(s.get()).toBe(false);
		vi.advanceTimersByTime(10);
		expect(s.get()).toBe(true);
		s.dispose();
	});
});

describe('fromInterval', () => {
	it('counts ticks and stops on dispose', () => {
		const s = fromInterval(10, { initialValue: -1 });
		vi.advanceTimersByTime(30);
		expect(s.get()).toBe(2);
		s.dispose();
		vi.advanceTimersByTime(30);
		expect(s.get()).toBe(2);
	});

	it('restarts the count on refresh', async () => {
		const s = fromInterval(10, { initialValue: -1 });
		vi.advanceTimersByTime(30);
		expect(s.get()).toBe(2);
		s.refresh();
		await vi.advanceTimersByTimeAsync(10);
		expect(s.get()).toBe(0);
		s.dispose();
	});
});

describe('fromMediaQuery', () => {
	it('tracks matches', () => {
		const list = Object.assign(new EventTarget(), { matches: false });
		vi.stubGlobal('matchMedia', () => list);
		const s = fromMediaQuery('(min-width: 1px)');
		expect(s.get()).toBe(false);
		list.matches = true;
		list.dispatchEvent(new Event('change'));
		expect(s.get()).toBe(true);
		s.dispose();
	});
});
