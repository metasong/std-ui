import { Signal } from 'signal-polyfill';
import { describe, expect, it } from 'vitest';
import { computed } from './computed.js';
import { state } from './state.js';
import { isSignalLike, isWritableSignal, markSignal, peekSignal, type ReadableSignal } from './signal-type.js';

describe('signal guards', () => {
	it('accept state(), computed() and standard signals', () => {
		expect(isSignalLike(state(1))).toBe(true);
		expect(isSignalLike(computed(() => 1))).toBe(true);
		expect(isSignalLike(new Signal.State(1))).toBe(true);
		expect(isWritableSignal(state(1))).toBe(true);
		expect(isWritableSignal(new Signal.State(1))).toBe(true);
		expect(isWritableSignal(computed(() => 1))).toBe(false);
	});
	it('accept a marked node, and need set() for writable', () => {
		const node = markSignal({ get: () => 1, peek: () => 1 });
		expect(isSignalLike(node)).toBe(true);
		expect(isWritableSignal(node)).toBe(false);
		expect(isWritableSignal(markSignal({ get: () => 1, set() {} }))).toBe(true);
	});
	it('reject plain values and unmarked accessors', () => {
		expect(isSignalLike({ get() {}, peek() {}, set() {} })).toBe(false);
		expect(isWritableSignal({ get() {}, set() {} })).toBe(false);
		expect(isSignalLike(new Map())).toBe(false);
		expect(isSignalLike(null)).toBe(false);
		expect(isSignalLike(1)).toBe(false);
	});
	it('peekSignal reads untracked with or without peek()', () => {
		expect(peekSignal(state(3))).toBe(3);
		expect(peekSignal(new Signal.State(4))).toBe(4);
	});
	it('state(), computed() and marked nodes with peek() are ReadableSignals', () => {
		const peekable: ReadableSignal<number>[] = [state(1), computed(() => 1), markSignal({ get: () => 1, peek: () => 1 })];
		expect(peekable.map((s) => s.peek())).toEqual([1, 1, 1]);
		// @ts-expect-error a bare standard signal has no peek()
		const bare: ReadableSignal<number> = new Signal.State(1);
		expect(bare).toBeDefined();
	});
});
