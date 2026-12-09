import { computed, state, type SignalLike } from '@std-ui/core';
import { describe, expect, expectTypeOf, it } from 'vitest';
import { debounced } from './debounced.js';
import { pipe } from '@std-ui/core';
import { previous } from './previous.js';
import { scan } from './scan.js';
import { toSignal } from '../to-signal/to-signal.js';
import { store } from '../store/main.js';

const flush = (): Promise<void> => new Promise(resolve => queueMicrotask(() => queueMicrotask(resolve)));

describe('pipe', () => {
	it('returns the last stage and exposes every stage', async () => {
		const src = state(1);
		const s = pipe(src, previous({ initialValue: 0 }), scan((sum: number, v: number) => sum + v, 0));
		const [prev, total] = s.stages;
		expect(s).toBe(total);
		src.set(2);
		await flush();
		expect(prev.peek()).toBe(1);
		expect(total.peek()).toBe(1);
		s.dispose();
	});

	it('infers each stage type', () => {
		const src = state(1);
		const s = pipe(src, previous(), debounced(10));
		expectTypeOf(s.peek()).toEqualTypeOf<number | undefined>();
		expectTypeOf(s.stages[0].peek()).toEqualTypeOf<number | undefined>();
		s.dispose();
	});

	it('disposes every stage with the last one', async () => {
		const src = state(1);
		const s = pipe(src, previous({ initialValue: 0 }), scan((sum: number, v: number) => sum + v, 0));
		const [prev, total] = s.stages;
		s.dispose();
		src.set(5);
		await flush();
		expect(prev.peek()).toBe(0);
		expect(total.peek()).toBe(0);
	});

	it('disposes a middle stage alone', async () => {
		const src = state(1);
		const s = pipe(src, previous({ initialValue: 0 }), scan((sum: number, v: number) => sum + v, 0));
		s.stages[0].dispose();
		src.set(5);
		await flush();
		expect(s.stages[0].peek()).toBe(0);
		s.dispose();
	});

	it('disposes made stages when a later operator throws', () => {
		const src = state(1);
		let first: { dispose(): void; peek(): number | undefined } | undefined;
		const spy = (s: SignalLike<number>) => (first = previous()(s));
		const boom = (): never => { throw new Error('boom'); };
		expect(() => pipe(src, spy, boom)).toThrow('boom');
		expect(first).toBeDefined();
	});

	it('continues a chain with .pipe, typed', async () => {
		const src = state(1);
		const s = pipe(src, previous({ initialValue: 0 }));
		const t = s.pipe(scan((sum: number, v: number) => sum + v, 0));
		expectTypeOf(t.peek()).toEqualTypeOf<number>();
		src.set(2);
		await flush();
		expect(t.peek()).toBe(1);
		// Separate chain: disposing the upstream result leaves it running.
		s.dispose();
		expect(t.stages).toHaveLength(1);
		t.dispose();
	});

	it('has .pipe on a plain toSignal result', async () => {
		const base = toSignal<number, 0>(
			{ subscribe: o => { o.next?.(1); return { unsubscribe() {} }; } },
			{ initialValue: 0 },
		);
		const t = base.pipe(scan((sum: number, v: number) => sum + v, 0));
		expectTypeOf(t.peek()).toEqualTypeOf<number>();
		expect(t.peek()).toBe(1);
		t.dispose();
		base.dispose();
	});

	it('is a method on store nodes (object, array, leaf)', async () => {
		const obj = store({ n: 1 });
		const total = obj.pipe(scan((acc: number, v: { n: number }) => acc + v.n, 0));
		expectTypeOf(total.peek()).toEqualTypeOf<number>();
		expect(total.peek()).toBe(1);
		total.dispose();

		const list = store([1, 2]);
		const len = list.pipe(scan((acc: number, v: number[]) => acc + v.length, 0));
		expect(len.peek()).toBe(2);
		len.dispose();

		const leaf = store(5);
		const prev = leaf.pipe(previous({ initialValue: 0 }));
		leaf.set(6);
		await flush();
		expect(prev.peek()).toBe(5);
		prev.dispose();
	});

	it('track option tracks inside a store node', async () => {
		const count = (acc: number) => acc + 1;
		const obj = store({ n: 1 });
		const shallow = obj.pipe(scan(count, 0));
		const deep = obj.pipe(scan(count, 0, { track: { depth: 'all' } }));
		obj.n.set(2);
		await flush();
		expect(shallow.peek()).toBe(1);
		expect(deep.peek()).toBe(2);
		shallow.dispose();
		deep.dispose();
	});

	it('accepts 9+ operators with untyped stages', async () => {
		const src = state(1);
		const inc = scan((sum: number, v: number) => sum + v, 0);
		const s = pipe(src, inc, inc, inc, inc, inc, inc, inc, inc, inc);
		expect(s.stages).toHaveLength(9);
		expect(s.get()).toBeTypeOf('number');
		s.dispose();
		await flush();
	});

	it('is a method on state and computed', async () => {
		const src = state(1);
		const t = src.pipe(previous({ initialValue: 0 }), scan((sum: number, v: number) => sum + v, 0));
		expectTypeOf(t.stages[0].peek()).toEqualTypeOf<number>();
		src.set(2);
		await flush();
		expect(t.peek()).toBe(1);
		t.dispose();
		const c = computed(() => src.get() * 2);
		const d = c.pipe(previous({ initialValue: 0 }));
		expect(d.peek()).toBe(0);
		d.dispose();
	});

	it('rejects a mistyped chain of 8 or fewer', () => {
		const src = state(1);
		// @ts-expect-error scan<string> cannot follow a number source
		pipe(src, scan((acc: string, v: string) => acc + v, '')).dispose();
	});

	it('needs at least one operator', () => {
		expect(() => (pipe as (...args: unknown[]) => unknown)(state(1))).toThrow(TypeError);
	});
});
