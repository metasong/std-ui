import { describe, expect, it } from 'vitest';
import { whenFlushed } from '../../../../core/src/reactive/effect/scheduler.js';
import { AttributePart } from '../../../../core/src/element/template/parts/index.js';
import { classMap } from '../../../../core/src/element/template/directives/class-map/index.js';
import { ResolvingDirective, directive, type DirectivePart } from '../../../../core/src/element/template/directives/directive.js';
import { state, type DepthOptions } from '../../../../core/src/reactive/index.js';
import { store } from './index.js';

/** Counts `update()` runs; `depth` is what a store argument tracks. */
class CountDeep extends ResolvingDirective {
	static runs = 0;
	update(_part: DirectivePart, _value: unknown) {
		CountDeep.runs++;
		return 'x';
	}
}
class CountOne extends CountDeep {
	static override readonly depth: DepthOptions = { depth: 1 };
}
class CountZero extends CountDeep {
	static override readonly depth: DepthOptions = { structure: true };
}
const countDeep = directive(CountDeep);
const countOne = directive(CountOne);
const countZero = directive(CountZero);

async function runsAfter(make: (s: ReturnType<typeof tree>) => unknown, write: (s: ReturnType<typeof tree>) => void): Promise<number> {
	const s = tree();
	const part = new AttributePart(document.createElement('div'), 'title');
	CountDeep.runs = 0;
	part.update([make(s) as never]);
	write(s);
	await whenFlushed();
	return CountDeep.runs - 1; // the first run is the render itself
}
const tree = () => store({ a: 1, nested: { x: 1 }, list: [1] });

describe('store node as a ResolvingDirective argument', () => {
	it('re-runs on a leaf write anywhere inside', async () => {
		const el = document.createElement('div');
		const part = new AttributePart(el, 'class');
		const s = store({ a: true, b: false });
		part.update([classMap(s as never)]);
		expect([...el.classList]).toEqual(['a']);
		s.b.set(true);
		await whenFlushed();
		expect([...el.classList].sort()).toEqual(['a', 'b']);
	});

	it('works for leaf nodes next to another signal (effect path)', async () => {
		const el = document.createElement('div');
		const part = new AttributePart(el, 'class');
		const s = store({ a: false });
		const other = state(true);
		part.update([classMap({ a: s.a, c: other })]);
		s.a.set(true);
		await whenFlushed();
		expect([...el.classList].sort()).toEqual(['a', 'c']);
	});

	it('tracks what the directive declares in `depth`', async () => {
		// default `{ depth: 'all' }`: a write nested below a member re-runs it
		expect(await runsAfter((s) => countDeep(s as never), (s) => s.nested.x.set(2))).toBe(1);
		// depth 1: a leaf member re-runs it, a write inside an object member does not
		expect(await runsAfter((s) => countOne(s as never), (s) => s.a.set(2))).toBe(1);
		expect(await runsAfter((s) => countOne(s as never), (s) => s.nested.x.set(2))).toBe(0);
		expect(await runsAfter((s) => countOne(s as never), (s) => s.list.push(2))).toBe(0);
		// structure only
		expect(await runsAfter((s) => countZero(s as never), (s) => s.a.set(2))).toBe(0);
		expect(await runsAfter((s) => countZero(s as never), (s) => s.set({ b: 1 } as never))).toBe(1);
	});

	it('classMap follows a leaf of a store argument that also has an object member', async () => {
		const el = document.createElement('div');
		const part = new AttributePart(el, 'class');
		const s = store({ a: true, nested: { x: 1 } });
		part.update([classMap(s as never)]);
		expect([...el.classList].sort()).toEqual(['a', 'nested']);
		s.a.set(false);
		await whenFlushed();
		expect([...el.classList]).toEqual(['nested']);
	});
});
