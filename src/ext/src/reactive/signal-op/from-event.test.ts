import { describe, expect, it } from 'vitest';
import { fromEvent, fromEventState } from './from-event.js';
import { toSignal } from '../to-signal/to-signal.js';

describe('fromEvent', () => {
	it('tracks the latest event and detaches on dispose', () => {
		const target = new EventTarget();
		const s = toSignal(fromEvent<CustomEvent<number>>(target, 'x'), { initialValue: null });
		expect(s.get()).toBeNull();
		target.dispatchEvent(new CustomEvent('x', { detail: 1 }));
		expect(s.get()?.detail).toBe(1);
		s.dispose();
		target.dispatchEvent(new CustomEvent('x', { detail: 2 }));
		expect(s.get()?.detail).toBe(1);
	});

	it('removes the listener on unsubscribe', () => {
		const target = new EventTarget();
		let calls = 0;
		const sub = fromEvent(target, 'x').subscribe({ next: () => { calls++; } });
		target.dispatchEvent(new Event('x'));
		sub.unsubscribe();
		target.dispatchEvent(new Event('x'));
		expect(calls).toBe(1);
	});
});

describe('fromEventState', () => {
	it('reads immediately and after each event', () => {
		const target = new EventTarget();
		let n = 1;
		const s = toSignal(fromEventState(target, 'x', () => n));
		expect(s.get()).toBe(1);
		n = 2;
		target.dispatchEvent(new Event('x'));
		expect(s.get()).toBe(2);
		s.dispose();
		n = 3;
		target.dispatchEvent(new Event('x'));
		expect(s.get()).toBe(2);
	});
});
