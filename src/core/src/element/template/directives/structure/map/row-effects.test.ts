import { beforeEach, describe, expect, it, vi } from 'vitest';
import { map, rows } from './index.js';
import { whenFlushed } from '../../../../../reactive/effect/scheduler.js';
import { computed, state } from '../../../../../reactive/index.js';
import { render } from '../../../render.js';
import { t } from '../../../tag-funcs/html/index.js';
import { ifElse } from '../if-else/index.js';

// The row effect is internal, so count the `Effect`s the directive makes by their label.
const created = vi.hoisted(() => [] as (string | undefined)[]);
vi.mock('../../../../../reactive/effect/effect.js', async (original) => {
	const mod = await original<typeof import('../../../../../reactive/effect/effect.js')>();
	class CountingEffect extends mod.Effect {
		constructor(action: ConstructorParameters<typeof mod.Effect>[0], after: null | (() => void), name?: string) {
			super(action, after, name);
			created.push(name);
		}
	}
	return { ...mod, Effect: CountingEffect };
});

const ROW_EFFECT = 'structure directive (map row)';
const rowEffects = () => created.filter((name) => name === ROW_EFFECT).length;

interface Row {
	name: ReturnType<typeof state<string>>;
	n: ReturnType<typeof state<number>>;
	id: number;
}
const row = (name: string, id = 1): Row => ({ name: state(name), n: state(1), id });

/** Renders one row built by `build` over a one-row source, and returns how many row effects were made. */
function effectsFor(build: (r: Row) => unknown): number {
	created.length = 0;
	const source = rows(state([row('a')]));
	render(t`<ul>${map(source, (r) => t`<li>${build(r)}</li>`)}</ul>`, document.createElement('div'));
	return rowEffects();
}

beforeEach(() => {
	created.length = 0;
});

describe('which row expressions need a row effect', () => {
	const outside = state('light');

	it.each([
		['the signal itself', (r: Row) => r.name],
		['a computed passed as a signal', (r: Row) => computed(() => r.n.get() * 2)],
		['an event handler', (r: Row) => () => r.name.set('x')],
		['a structure directive', (r: Row) => ifElse(r.name, () => t`yes`)],
		['a plain value from the row', (r: Row) => r.id],
		['a peek', (r: Row) => r.name.peek()],
	])('makes none for %s', (_, build) => {
		expect(effectsFor(build)).toBe(0);
	});

	it.each([
		['a get() of the row\'s signal', (r: Row) => r.name.get()],
		['a get() of an outside signal', () => outside.get()],
		['a get() in a branch', (r: Row) => (r.n.get() > 0 ? 'x' : outside.get())],
	])('makes one for %s', (_, build) => {
		expect(effectsFor(build)).toBe(1);
	});

	it('makes one for a get() before the template', () => {
		created.length = 0;
		const source = rows(state([row('a')]));
		render(
			t`<ul>${map(source, (r) => {
				const name = r.name.get();
				return t`<li>${name}</li>`;
			})}</ul>`,
			document.createElement('div'),
		);
		expect(rowEffects()).toBe(1);
	});

	it('follows a read that starts only in a later branch, and never drops the effect', async () => {
		const c = document.createElement('div');
		const flag = state(false);
		const a = row('a');
		created.length = 0;
		render(t`<ul>${map(rows(state([a])), (r) => t`<li>${r.n.get() > 0 ? (flag.get() ? 'on' : 'off') : ''}</li>`)}</ul>`, c);
		expect(c.textContent).toBe('off');
		flag.set(true);
		await whenFlushed();
		expect(c.textContent).toBe('on');
		expect(rowEffects()).toBe(1);
	});

	it('makes an effect only for the rows that read', () => {
		created.length = 0;
		const list = [row('a', 1), row('b', 2)];
		render(
			t`<ul>${map(rows(state(list)), (r) => t`<li>${r.id === 1 ? r.name : r.name.get()}</li>`)}</ul>`,
			document.createElement('div'),
		);
		expect(rowEffects()).toBe(1);
	});
});
