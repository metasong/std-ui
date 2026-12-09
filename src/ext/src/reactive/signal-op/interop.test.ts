import { state } from '@std-ui/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { toSignal } from '../to-signal/to-signal.js';
import { fromMediaQuery } from './from-media-query.js';
import { toAsyncIterable } from './to-async-iterable.js';
import { toObservable } from './to-observable.js';

const flush = (): Promise<void> => new Promise(resolve => queueMicrotask(() => queueMicrotask(resolve)));

afterEach(() => { vi.unstubAllGlobals(); });

describe('toObservable', () => {
	it('emits the current value, then changes, until unsubscribed', async () => {
		const src = state(1);
		const seen: number[] = [];
		const sub = toObservable(src).subscribe(v => seen.push(v));
		src.set(2);
		await flush();
		sub.unsubscribe();
		src.set(3);
		await flush();
		expect(seen).toEqual([1, 2]);
	});

	it('feeds toSignal through the interop key', async () => {
		const src = state(1);
		const s = toSignal({ '@@observable': () => toObservable(src) });
		expect(s.get()).toBe(1);
		src.set(2);
		await flush();
		expect(s.get()).toBe(2);
		s.dispose();
	});
});

describe('toAsyncIterable', () => {
	it('yields current value and changes, and stops on break', async () => {
		const src = state(1);
		const seen: number[] = [];
		for await (const v of toAsyncIterable(src)) {
			seen.push(v);
			if (v === 1) queueMicrotask(() => src.set(2));
			if (v === 2) break;
		}
		expect(seen).toEqual([1, 2]);
	});

	it('ends when aborted', async () => {
		const src = state(1);
		const ac = new AbortController();
		const it = toAsyncIterable(src, { signal: ac.signal })[Symbol.asyncIterator]();
		expect(await it.next()).toEqual({ done: false, value: 1 });
		const pending = it.next();
		ac.abort();
		expect(await pending).toEqual({ done: true, value: undefined });
	});
});

describe('fromMediaQuery', () => {
	it('tracks matches', () => {
		const list = Object.assign(new EventTarget(), { matches: false });
		vi.stubGlobal('matchMedia', () => list);
		const s = toSignal(fromMediaQuery('(min-width: 1px)'));
		expect(s.get()).toBe(false);
		list.matches = true;
		list.dispatchEvent(new Event('change'));
		expect(s.get()).toBe(true);
		s.dispose();
	});
});
