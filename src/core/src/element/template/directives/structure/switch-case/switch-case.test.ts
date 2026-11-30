import { describe, expect, it } from 'vitest';
import { switchCase } from './index.js';
import { effect } from '../../../../../reactive/effect/effect.js';
import { whenFlushed } from '../../../../../reactive/effect/scheduler.js';
import { state, type ReadableSignal } from '../../../../../reactive/index.js';
import { render } from '../../../render.js';
import { t } from '../../../tag-funcs/html/index.js';

const box = () => document.createElement('div');

type Phase = 'loading' | 'error' | 'ready';

describe('switchCase()', () => {
	it('renders the named case, else default, else nothing', async () => {
		const c = box();
		const v = state('a');
		render(t`<div>${switchCase<string>(v, { a: () => t`<b>A</b>`, default: () => t`<i>D</i>` })}</div>`, c);
		expect(c.innerHTML).toContain('<b>A</b>');
		v.set('zzz');
		await whenFlushed();
		expect(c.innerHTML).toContain('<i>D</i>');

		const d = box();
		render(t`<div>${switchCase<string>(state('zzz'), { default: () => 'x' })}</div>`, d);
		expect(d.textContent).toBe('x');

		const e = box();
		render(t`<div>${switchCase<'a' | 'b'>(state('a'), { a: () => t`<b>A</b>`, b: () => t`<i>B</i>` })}</div>`, e);
		expect(e.querySelector('b')).not.toBeNull();
	});

	it('does not select inherited object keys', () => {
		const c = box();
		render(t`<div>${switchCase<string>(state('toString'), { default: () => 'fallback' })}</div>`, c);
		expect(c.textContent).toBe('fallback');
	});

	it('matches a number against its string case name', () => {
		const c = box();
		render(t`<div>${switchCase<number>(state(2), { 1: () => 'one', 2: () => 'two' })}</div>`, c);
		expect(c.textContent).toBe('two');
	});

	it('re-renders only on a change of case, without re-running the host', async () => {
		const c = box();
		const phase = state<Phase>('loading');
		const runs = { loading: 0, error: 0, ready: 0 };
		let hostRuns = 0;
		const stop = effect(() => {
			hostRuns++;
			render(
				t`<div>${switchCase(phase, {
					loading: () => (runs.loading++, t`<i>loading</i>`),
					error: () => (runs.error++, t`<i>error</i>`),
					ready: () => (runs.ready++, t`<i>ready</i>`),
				})}</div>`,
				c,
			);
		});
		expect(c.textContent).toBe('loading');
		phase.set('ready');
		await whenFlushed();
		expect(c.textContent).toBe('ready');
		expect(runs).toEqual({ loading: 1, error: 0, ready: 1 });
		expect(hostRuns).toBe(1);
		stop();
	});

	it('drops the dependencies of an arm once another arm is selected', async () => {
		const c = box();
		const which = state<'a' | 'b'>('a');
		const onlyA = state(0);
		let aRuns = 0;
		render(
			t`<div>${switchCase(which, {
				a: () => (aRuns++, t`<p>${onlyA.get()}</p>`),
				b: () => t`<p>b</p>`,
			})}</div>`,
			c,
		);
		which.set('b');
		await whenFlushed();
		const before = aRuns;
		onlyA.set(1);
		await whenFlushed();
		expect(aRuns).toBe(before);
	});

	it('keeps a case switched away from by default, and rebuilds it with { cache: false }', async () => {
		const typed = async (cache: boolean | undefined) => {
			const c = box();
			const which = state<'a' | 'b'>('a');
			render(
				t`<div>${switchCase(which, { a: () => t`<input />`, b: () => t`<p>b</p>` }, cache === undefined ? undefined : { cache })}</div>`,
				c,
			);
			c.querySelector('input')!.value = 'typed';
			which.set('b');
			await whenFlushed();
			which.set('a');
			await whenFlushed();
			return c.querySelector('input')!.value;
		};
		expect(await typed(undefined)).toBe('typed');
		expect(await typed(false)).toBe('');
	});

	it('requires every member of a union unless there is a default', () => {
		const ok = (phase: ReadableSignal<Phase>) =>
			switchCase(phase, {
				loading: () => 'l',
				error: () => 'e',
				ready: () => 'r',
			});
		// @ts-expect-error `ready` has no case and there is no `default`
		const missing = (phase: ReadableSignal<Phase>) => switchCase(phase, { loading: () => 'l', error: () => 'e' });
		const withDefault = (phase: ReadableSignal<Phase>) => switchCase(phase, { loading: () => 'l', default: () => 'd' });
		expect([ok, missing, withDefault]).toHaveLength(3);
	});

	it('throws for a value that is not a signal, naming the function', () => {
		// @ts-expect-error a plain value is a type error; the runtime check catches the `.get()` mistake
		expect(() => render(t`<div>${switchCase<string>('a', { a: () => 'a' })}</div>`, box())).toThrow(/switchCase/);
	});

	it('throws when bound to an attribute', () => {
		expect(() => render(t`<div class=${switchCase<string>(state('a'), { a: () => 'a' })}></div>`, box())).toThrow(/switchCase/);
	});
});
