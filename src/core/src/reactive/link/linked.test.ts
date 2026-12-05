import { describe, expect, it, vi } from 'vitest';
import { flushEffects } from '../effect/test-helpers.js';
import { isWritableSignal } from '../signal/signal-type.js';
import { computed } from '../signal/computed.js';
import { state } from '../signal/state.js';
import { linkSignal } from './linked.js';

describe('linkSignal(source)', () => {
	it('follows the source', () => {
		const src = state(1);
		const linked = linkSignal(src);
		expect(linked.get()).toBe(1);
		src.set(2);
		expect(linked.get()).toBe(2);
	});

	it('set() overrides until the source changes', () => {
		const src = state(1);
		const linked = linkSignal(src);
		linked.set(10);
		expect(linked.get()).toBe(10);
		src.set(2);
		expect(linked.get()).toBe(2);
	});

	it('update() works from the current value', () => {
		const linked = linkSignal(state(1));
		expect(linked.update(v => v + 1)).toBe(2);
		expect(linked.get()).toBe(2);
	});

	it('a source change equals() deems equal does not reset the override', () => {
		const src = state({ id: 1, n: 0 }, { equals: (a, b) => a.id === b.id });
		const linked = linkSignal(src);
		linked.set({ id: 9, n: 0 });
		src.set({ id: 1, n: 5 });
		expect(linked.get().id).toBe(9);
	});

	it('is accepted as a writable signal', () => {
		expect(isWritableSignal(linkSignal(state(1)))).toBe(true);
	});

	it('accepts a getter source', () => {
		const a = state(1);
		const linked = linkSignal(() => a.get() * 2, { convert: n => `v${n}` });
		expect(linked.get()).toBe('v2');
		a.set(2);
		expect(linked.get()).toBe('v4');
	});
});

describe('linkSignal(source, { convert })', () => {
	it('passes the previous source/value pair', () => {
		const src = state(1);
		const seen: unknown[] = [];
		const linked = linkSignal(src, {
			convert: (s, prev) => {
				seen.push(prev);
				return s * 2;
			},
		});
		linked.get();
		src.set(2);
		linked.get();
		expect(seen).toEqual([undefined, { source: 1, value: 2 }]);
	});

	it('does not track signals read inside convert', () => {
		const src = state(1);
		const other = state(100);
		const spy = vi.fn((s: number) => s + other.get());
		const linked = linkSignal(src, { convert: spy });
		linked.get();
		other.set(200);
		linked.get();
		expect(spy).toHaveBeenCalledTimes(1);
	});

	it('convertBack writes through to a writable source', () => {
		const c = state(20);
		const f = linkSignal(c, { convert: v => v * 2, convertBack: v => v / 2 });
		expect(f.get()).toBe(40);
		f.set(100);
		expect(c.get()).toBe(50);
		expect(f.get()).toBe(100);
	});

	it('convertBack with a read-only source falls back to a local override', () => {
		const src = computed(() => 1);
		const f = linkSignal(src, { convert: v => v * 2, convertBack: v => v / 2 });
		f.set(10);
		expect(f.get()).toBe(10);
	});
});

describe('linkSignal(source, { cut })', () => {
	it("toTarget 'source': keeps only the initial source value", () => {
		const src = state(1);
		const linked = linkSignal(src, { cut: { toTarget: 'source' } });
		expect(linked.get()).toBe(1);
		src.set(2);
		expect(linked.get()).toBe(1);
		src.set(3);
		expect(linked.get()).toBe(1);
		linked.set(9);
		expect(linked.get()).toBe(9);
	});

	it("toTarget 'target': the first set() stops following the source for good", () => {
		const src = state(1);
		const linked = linkSignal(src, { cut: { toTarget: 'target' } });
		src.set(2);
		expect(linked.get()).toBe(2);
		linked.set(10);
		src.set(3);
		expect(linked.get()).toBe(10);
		linked.set(11);
		expect(linked.get()).toBe(11);
	});

	it('toTarget with another signal: cuts when it changes', () => {
		const src = state(1);
		const lock = state(false);
		const linked = linkSignal(src, { cut: { toTarget: lock } });
		src.set(2);
		expect(linked.get()).toBe(2);
		lock.set(true);
		expect(linked.get()).toBe(2);
		src.set(3);
		expect(linked.get()).toBe(2);
	});

	it('toSource: a foreign change of the cut signal makes set() local', () => {
		const src = state(1);
		const lock = state(0);
		const linked = linkSignal(src, { convertBack: v => v, cut: { toSource: lock } });
		linked.set(5);
		expect(src.get()).toBe(5);
		lock.set(1);
		linked.set(8);
		expect(src.get()).toBe(5);
		expect(linked.get()).toBe(8);
	});
});

describe('linkSignal(source, target)', () => {
	it('two-way by default: source wins the initial sync', async () => {
		const a = state(1);
		const b = state(0);
		linkSignal(a, b);
		expect(b.get()).toBe(1);
		b.set(5);
		await flushEffects();
		expect(a.get()).toBe(5);
		a.set(7);
		await flushEffects();
		expect(b.get()).toBe(7);
	});

	it('sourceToTarget does not write back', async () => {
		const a = state(1);
		const b = state(0);
		linkSignal(a, b, { direction: 'sourceToTarget' });
		expect(b.get()).toBe(1);
		b.set(5);
		await flushEffects();
		expect(a.get()).toBe(1);
		a.set(2);
		await flushEffects();
		expect(b.get()).toBe(2);
	});

	it('targetToSource: target wins the initial sync and source does not flow', async () => {
		const a = state(1);
		const b = state(9);
		linkSignal(a, b, { direction: 'targetToSource' });
		expect(a.get()).toBe(9);
		a.set(3);
		await flushEffects();
		expect(b.get()).toBe(9);
		b.set(4);
		await flushEffects();
		expect(a.get()).toBe(4);
	});

	it('unlink stops both directions', async () => {
		const a = state(1);
		const b = state(1);
		const unlink = linkSignal(a, b);
		unlink();
		a.set(2);
		b.set(3);
		await flushEffects();
		expect(a.get()).toBe(2);
		expect(b.get()).toBe(3);
	});

	it('cut.toTarget = source: only the initial source value reaches the target', async () => {
		const a = state(1);
		const b = state(0);
		linkSignal(a, b, { direction: 'sourceToTarget', cut: { toTarget: a } });
		expect(b.get()).toBe(1);
		a.set(2);
		await flushEffects();
		expect(b.get()).toBe(1);
		a.set(3);
		await flushEffects();
		expect(b.get()).toBe(1);
	});

	it('cut.toTarget = target: a manual set on the target stops the source', async () => {
		const a = state(1);
		const b = state(0);
		linkSignal(a, b, { direction: 'sourceToTarget', cut: { toTarget: b } });
		a.set(2);
		await flushEffects();
		expect(b.get()).toBe(2); // link's own write is not a cut
		b.set(50);
		await flushEffects();
		a.set(3);
		await flushEffects();
		expect(b.get()).toBe(50);
	});

	it('cut.toTarget leaves the other direction running', async () => {
		const a = state(1);
		const b = state(0);
		linkSignal(a, b, { cut: { toTarget: b } });
		b.set(5);
		await flushEffects();
		expect(a.get()).toBe(5);
		a.set(9);
		await flushEffects();
		expect(b.get()).toBe(5);
	});

	it('converts between different types and does not bounce a lossy conversion', async () => {
		const n = state(1.4);
		const text = state('');
		const toText = vi.fn((v: number) => String(Math.round(v)));
		linkSignal(n, text, { convert: toText, convertBack: s => Number(s) });
		expect(text.get()).toBe('1');
		// "1" -> 1 would overwrite 1.4: the echo guard must keep n untouched.
		await flushEffects();
		expect(n.get()).toBe(1.4);
		text.set('7');
		await flushEffects();
		expect(n.get()).toBe(7);
		n.set(8.2);
		await flushEffects();
		expect(text.get()).toBe('8');
		expect(n.get()).toBe(8.2);
	});
});
