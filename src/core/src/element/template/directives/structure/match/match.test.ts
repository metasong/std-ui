import { describe, expect, it } from 'vitest';
import { match } from './index.js';
import { effect } from '../../../../../reactive/effect/effect.js';
import { whenFlushed } from '../../../../../reactive/effect/scheduler.js';
import { state } from '../../../../../reactive/index.js';
import { render } from '../../../render.js';
import { t } from '../../../tag-funcs/html/index.js';

const box = () => document.createElement('div');

describe('match()', () => {
	it('renders the first accepting predicate, else the fallback, else nothing', async () => {
		const c = box();
		const score = state(95);
		render(t`<div>${match(score, [[s => s >= 90, () => 'A'], [s => s >= 80, () => 'B']], () => 'C')}</div>`, c);
		expect(c.textContent).toBe('A');
		score.set(85);
		await whenFlushed();
		expect(c.textContent).toBe('B');
		score.set(10);
		await whenFlushed();
		expect(c.textContent).toBe('C');

		const d = box();
		render(t`<div>${match(state(1), [[s => s > 5, () => 'big']])}</div>`, d);
		expect(d.textContent).toBe('');
	});

	it('picks the first of several accepting predicates', () => {
		const c = box();
		render(t`<div>${match(state(10), [[s => s > 1, () => 'first'], [s => s > 5, () => 'second']])}</div>`, c);
		expect(c.textContent).toBe('first');
	});

	it('does not re-run a case, or the host, when the signal changes within the same range', async () => {
		const c = box();
		const n = state(3);
		let few = 0;
		let hostRuns = 0;
		const stop = effect(() => {
			hostRuns++;
			render(t`<div>${match(n, [[v => v < 10, () => (few++, 'few')], [v => v >= 10, () => 'many']])}</div>`, c);
		});
		n.set(5);
		await whenFlushed();
		expect(few).toBe(1);
		n.set(20);
		await whenFlushed();
		expect(c.textContent).toBe('many');
		expect(hostRuns).toBe(1);
		stop();
	});

	it('re-selects when a signal read by a predicate changes', async () => {
		const c = box();
		const limit = state(10);
		render(t`<div>${match(state(5), [[v => v < limit.get(), () => 'under']], () => 'over')}</div>`, c);
		expect(c.textContent).toBe('under');
		limit.set(1);
		await whenFlushed();
		expect(c.textContent).toBe('over');
	});

	it('keeps a case switched away from by default, and rebuilds it with { cache: false }', async () => {
		const typed = async (cache: boolean | undefined) => {
			const c = box();
			const n = state(1);
			render(
				t`<div>${match(
					n,
					[[v => v === 1, () => t`<input />`], [v => v === 2, () => t`<p>two</p>`]],
					null,
					cache === undefined ? undefined : { cache },
				)}</div>`,
				c,
			);
			c.querySelector('input')!.value = 'typed';
			n.set(2);
			await whenFlushed();
			n.set(1);
			await whenFlushed();
			return c.querySelector('input')!.value;
		};
		expect(await typed(undefined)).toBe('typed');
		expect(await typed(false)).toBe('');
	});

	it('throws for a value that is not a signal, naming the function', () => {
		// @ts-expect-error a plain value is a type error; the runtime check catches the `.get()` mistake
		expect(() => render(t`<div>${match(1, [[() => true, () => 'a']])}</div>`, box())).toThrow(/match/);
	});

	it('throws when bound to an attribute', () => {
		expect(() => render(t`<div class=${match(state(1), [[() => true, () => 'a']])}></div>`, box())).toThrow(/match/);
	});
});
