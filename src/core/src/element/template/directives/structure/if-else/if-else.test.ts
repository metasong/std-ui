import { describe, expect, it } from 'vitest';
import { ifElse } from './index.js';
import { effect } from '../../../../../reactive/effect/effect.js';
import { whenFlushed } from '../../../../../reactive/effect/scheduler.js';
import { computed, state } from '../../../../../reactive/index.js';
import { render } from '../../../render.js';
import { t } from '../../../tag-funcs/html/index.js';

const box = () => document.createElement('div');

describe('ifElse()', () => {
	it('renders then or otherwise, and nothing without otherwise', async () => {
		const c = box();
		const on = state(true);
		render(t`<div>${ifElse(on, () => t`<b>yes</b>`, () => t`<i>no</i>`)}</div>`, c);
		expect(c.innerHTML).toContain('<b>yes</b>');
		on.set(false);
		await whenFlushed();
		expect(c.innerHTML).toContain('<i>no</i>');
		expect(c.innerHTML).not.toContain('<b>');

		const d = box();
		render(t`<div>${ifElse(state(false), () => t`<b>yes</b>`)}</div>`, d);
		expect(d.querySelector('b')).toBeNull();
	});

	it('follows the signal without re-running the host template', async () => {
		const c = box();
		const on = state(false);
		let hostRuns = 0;
		let thenRuns = 0;
		const stop = effect(() => {
			hostRuns++;
			render(t`<div>${ifElse(on, () => (thenRuns++, t`<b>yes</b>`), () => t`<i>no</i>`)}</div>`, c);
		});
		expect(c.innerHTML).toContain('<i>no</i>');

		on.set(true);
		await whenFlushed();
		expect(c.innerHTML).toContain('<b>yes</b>');
		expect(c.innerHTML).not.toContain('<i>');
		expect(hostRuns).toBe(1);
		expect(thenRuns).toBe(1);
		stop();
	});

	it('does not re-run the host when a branch reads a signal, only that branch', async () => {
		const c = box();
		const label = state('a');
		let hostRuns = 0;
		const stop = effect(() => {
			hostRuns++;
			render(t`<div>${ifElse(state(true), () => t`<b>${label.get()}</b>`)}</div>`, c);
		});
		const b = c.querySelector('b')!;
		label.set('b');
		await whenFlushed();
		expect(hostRuns).toBe(1);
		expect(c.querySelector('b')).toBe(b);
		expect(b.textContent).toBe('b');
		stop();
	});

	it('follows a derived condition made with computed()', async () => {
		const c = box();
		const a = state(true);
		const b = state(true);
		let hostRuns = 0;
		const stop = effect(() => {
			hostRuns++;
			render(t`<div>${ifElse(computed(() => a.get() && b.get()), () => t`<b>both</b>`, () => t`<i>not</i>`)}</div>`, c);
		});
		expect(c.innerHTML).toContain('<b>both</b>');
		b.set(false);
		await whenFlushed();
		expect(c.innerHTML).toContain('<i>not</i>');
		expect(hostRuns).toBe(1);
		stop();
	});

	it('does not re-run a branch when the condition changes but selects the same one', async () => {
		const c = box();
		const n = state(1);
		let runs = 0;
		render(t`<div>${ifElse(n, () => (runs++, t`<b>on</b>`))}</div>`, c);
		n.set(2);
		await whenFlushed();
		expect(runs).toBe(1);
	});

	it.each([0, '', NaN, null, undefined])('treats %s as false and leaks no text', value => {
		const c = box();
		render(t`<div>${ifElse(state(value), () => t`<b>on</b>`)}</div>`, c);
		expect(c.textContent).toBe('');
	});

	describe('cache', () => {
		const run = async (cache: boolean | undefined) => {
			const c = box();
			const on = state(true);
			const options = cache === undefined ? undefined : { cache };
			render(t`<div>${ifElse(on, () => t`<input />`, () => t`<p>other</p>`, options)}</div>`, c);
			c.querySelector('input')!.value = 'typed';
			on.set(false);
			await whenFlushed();
			on.set(true);
			await whenFlushed();
			return c.querySelector('input')!.value;
		};

		it('is off by default: the branch is rebuilt', async () => {
			expect(await run(undefined)).toBe('');
		});
		it('keeps the DOM of the branch switched away from with { cache: true }', async () => {
			expect(await run(true)).toBe('typed');
		});
	});

	it('stops following the signal once removed', async () => {
		const c = box();
		const on = state(true);
		let runs = 0;
		const view = (show: boolean) => t`<div>${show ? ifElse(on, () => (runs++, t`<b>x</b>`), () => (runs++, t`<i>y</i>`)) : 'off'}</div>`;
		render(view(true), c);
		render(view(false), c);
		const before = runs;
		on.set(false);
		await whenFlushed();
		expect(runs).toBe(before);
		expect(c.textContent).toBe('off');
	});

	it('throws for a value that is not a signal, naming the function', () => {
		// @ts-expect-error a plain value is a type error; the runtime check catches the `.get()` mistake
		expect(() => render(t`<div>${ifElse(true, () => 'a')}</div>`, box())).toThrow(/ifElse/);
	});

	it('throws when bound to an attribute', () => {
		expect(() => render(t`<div class=${ifElse(state(true), () => 'a')}></div>`, box())).toThrow(/ifElse/);
	});
});
