// Naming: `s` is the source signal and `t` the target; values are 's0', 's1'... and 't0', 't1'... in the order set.
import { describe, expect, it, vi } from 'vitest';
import { flushEffects } from '../effect/test-helpers.js';
import { isWritableSignal } from '../signal/signal-type.js';
import { computed } from '../signal/computed.js';
import { state } from '../signal/state.js';
import { linkSignal } from './linked.js';

describe('linkSignal(source)', () => {
	it('follows the source', () => {
		const s = state('s0');
		const t = linkSignal(s);
		expect(t.get()).toBe('s0');
		s.set('s1');
		expect(t.get()).toBe('s1');
	});

	it('set() overrides until the source changes', () => {
		const s = state('s0');
		const t = linkSignal(s);
		t.set('t1');
		expect(t.get()).toBe('t1');
		s.set('s1');
		expect(t.get()).toBe('s1');
	});

	it('update() works from the current value', () => {
		const t = linkSignal(state('s0'));
		expect(t.update(v => v + '!')).toBe('s0!');
		expect(t.get()).toBe('s0!');
	});

	it('a source change equals() deems equal does not reset the override', () => {
		const s = state({ id: 's0', n: 0 }, { equals: (a, b) => a.id === b.id });
		const t = linkSignal(s);
		t.set({ id: 't1', n: 0 });
		s.set({ id: 's0', n: 5 });
		expect(t.get().id).toBe('t1');
	});

	it('is accepted as a writable signal', () => {
		expect(isWritableSignal(linkSignal(state('s0')))).toBe(true);
	});

	it('accepts a getter source', () => {
		const s = state('s0');
		const t = linkSignal(() => s.get(), { convert: v => `<${v}>` });
		expect(t.get()).toBe('<s0>');
		s.set('s1');
		expect(t.get()).toBe('<s1>');
	});
});

describe('linkSignal(source, { convert })', () => {
	it('passes the previous source/value pair', () => {
		const s = state('s0');
		const seen: unknown[] = [];
		const t = linkSignal(s, {
			convert: (v, prev) => {
				seen.push(prev);
				return v + '!';
			},
		});
		t.get();
		s.set('s1');
		t.get();
		expect(seen).toEqual([undefined, { source: 's0', value: 's0!' }]);
	});

	it('does not track signals read inside convert', () => {
		const s = state('s0');
		const other = state('o0');
		const spy = vi.fn((v: string) => v + other.get());
		const t = linkSignal(s, { convert: spy });
		t.get();
		other.set('o1');
		t.get();
		expect(spy).toHaveBeenCalledTimes(1);
	});

	it('convertBack writes through to a writable source', () => {
		const s = state('s0');
		const t = linkSignal(s, { twoWay: true, convert: v => v + '!', convertBack: v => v.slice(0, -1) });
		expect(t.get()).toBe('s0!');
		t.set('t1!');
		expect(s.get()).toBe('t1');
		expect(t.get()).toBe('t1!');
	});

	it('convertBack with a read-only source falls back to a local override', () => {
		const s = computed(() => 's0');
		const t = linkSignal(s, { twoWay: true, convert: v => v + '!', convertBack: v => v.slice(0, -1) });
		t.set('t1!');
		expect(t.get()).toBe('t1!');
	});
});

describe('linkSignal(source, { cut })', () => {
	it("toTarget 'source': keeps only the initial source value", () => {
		const s = state('s0');
		const t = linkSignal(s, { cut: { toTarget: 'source' } });
		expect(t.get()).toBe('s0');
		s.set('s1');
		expect(t.get()).toBe('s0');
		s.set('s2');
		expect(t.get()).toBe('s0');
		t.set('t1');
		expect(t.get()).toBe('t1');
	});

	it("toTarget 'target': the first set() stops following the source for good", () => {
		const s = state('s0');
		const t = linkSignal(s, { cut: { toTarget: 'target' } });
		s.set('s1');
		expect(t.get()).toBe('s1');
		t.set('t1');
		s.set('s2');
		expect(t.get()).toBe('t1');
		t.set('t2');
		expect(t.get()).toBe('t2');
	});

	it('toTarget with another signal: cuts when it changes', () => {
		const s = state('s0');
		const lock = state(false);
		const t = linkSignal(s, { cut: { toTarget: lock } });
		s.set('s1');
		expect(t.get()).toBe('s1');
		lock.set(true);
		expect(t.get()).toBe('s1');
		s.set('s2');
		expect(t.get()).toBe('s1');
	});

	it('toSource: a foreign change of the cut signal makes set() local', () => {
		const s = state('s0');
		const lock = state(0);
		const t = linkSignal(s, { twoWay: true, convertBack: v => v, cut: { toSource: lock } });
		t.set('t1');
		expect(s.get()).toBe('t1');
		lock.set(1);
		t.set('t2');
		expect(s.get()).toBe('t1');
		expect(t.get()).toBe('t2');
	});

	it("toSource 'target': only the first set() reaches the source", () => {
		const s = state('s0');
		const t = linkSignal(s, { twoWay: true, convertBack: v => v, cut: { toSource: 'target' } });
		t.set('t1');
		expect(s.get()).toBe('t1');
		t.set('t2');
		expect(s.get()).toBe('t1');
		expect(t.get()).toBe('t2');
	});
});

describe('linkSignal(source, target)', () => {
	it('twoWay: source wins the initial sync', async () => {
		const s = state('s0');
		const t = state('t0');
		linkSignal(s, t, { twoWay: true });
		expect(t.get()).toBe('s0');
		t.set('t1');
		await flushEffects();
		expect(s.get()).toBe('t1');
		s.set('s2');
		await flushEffects();
		expect(t.get()).toBe('s2');
	});

	it('one-way by default: does not write back', async () => {
		const s = state('s0');
		const t = state('t0');
		linkSignal(s, t);
		expect(t.get()).toBe('s0');
		t.set('t1');
		await flushEffects();
		expect(s.get()).toBe('s0');
		s.set('s1');
		await flushEffects();
		expect(t.get()).toBe('s1');
	});

	it('convertBack or cut.toSource without twoWay throws (dev)', () => {
		expect(() => linkSignal(state('s0'), state('t0'), { convertBack: v => v })).toThrow(/twoWay/);
		expect(() => linkSignal(state('s0'), state('t0'), { cut: { toSource: 'target' } })).toThrow(/twoWay/);
		expect(() => linkSignal(state('s0'), { convertBack: v => v })).toThrow(/twoWay/);
	});

	it('unlink stops both directions', async () => {
		const s = state('s0');
		const t = state('t0');
		const unlink = linkSignal(s, t, { twoWay: true });
		unlink();
		s.set('s1');
		t.set('t1');
		await flushEffects();
		expect(s.get()).toBe('s1');
		expect(t.get()).toBe('t1');
	});

	it("cut.toTarget 'source': only the initial source value reaches the target", async () => {
		const s = state('s0');
		const t = state('t0');
		linkSignal(s, t, { cut: { toTarget: 'source' } });
		expect(t.get()).toBe('s0');
		s.set('s1');
		await flushEffects();
		expect(t.get()).toBe('s0');
		s.set('s2');
		await flushEffects();
		expect(t.get()).toBe('s0');
	});

	it("cut.toTarget 'target': a manual set on the target stops the source", async () => {
		const s = state('s0');
		const t = state('t0');
		linkSignal(s, t, { cut: { toTarget: 'target' } });
		s.set('s1');
		await flushEffects();
		expect(t.get()).toBe('s1'); // link's own write is not a cut
		t.set('t2');
		await flushEffects();
		s.set('s3');
		await flushEffects();
		expect(t.get()).toBe('t2');
	});

	it('cut.toTarget accepts a real signal', async () => {
		const s = state('s0');
		const t = state('t0');
		linkSignal(s, t, { cut: { toTarget: s } });
		s.set('s1');
		await flushEffects();
		expect(t.get()).toBe('s0');
	});

	it('cut.toTarget leaves the other direction running', async () => {
		const s = state('s0');
		const t = state('t0');
		linkSignal(s, t, { twoWay: true, cut: { toTarget: 'target' } });
		t.set('t1');
		await flushEffects();
		expect(s.get()).toBe('t1');
		s.set('s2');
		await flushEffects();
		expect(t.get()).toBe('t1');
	});

	it('converts and does not bounce a lossy conversion', async () => {
		// convert keeps only the first character, so convertBack can not restore the source.
		const s = state('s0');
		const t = state('');
		linkSignal(s, t, { twoWay: true, convert: v => v.slice(0, 1), convertBack: v => v + '?' });
		expect(t.get()).toBe('s');
		// 's' -> 's?' would overwrite 's0': the echo guard must keep s untouched.
		await flushEffects();
		expect(s.get()).toBe('s0');
		t.set('t1');
		await flushEffects();
		expect(s.get()).toBe('t1?');
		s.set('s2');
		await flushEffects();
		expect(t.get()).toBe('s');
		expect(s.get()).toBe('s2');
	});
});
