// Naming: `s` is the source signal, `t` the signal held by the element property; values 's0', 't0', 'p1'...
import { afterEach, describe, expect, it } from 'vitest';
import { t as html } from '../../tag-funcs/html/index.js';
import { render, unmount } from '../../render.js';
import { whenFlushed } from '../../../../reactive/effect/scheduler.js';
import { computed, state, type State } from '../../../../reactive/index.js';

class PropTarget extends HTMLElement {
	level: State<string> = state('t0');
	plain = 'plain0';
}
customElements.define('prop-part-target', PropTarget);

// Custom elements are only upgraded (so `level` exists) once they are in the live document.
const mount = (view: () => ReturnType<typeof html>) => {
	const host = document.body.appendChild(document.createElement('div'));
	render(view(), host);
	return { host, target: host.querySelector('prop-part-target') as PropTarget };
};

afterEach(() => {
	document.body.textContent = '';
});

describe('PropertyPart with a signal-valued property', () => {
	it('a plain value is written through .set(), not by replacing the signal', () => {
		const { target } = mount(() => html`<prop-part-target .level=${'p1'}></prop-part-target>`);
		expect(typeof target.level.get).toBe('function');
		expect(target.level.get()).toBe('p1');
	});

	it('re-render with a new plain value sets, never replaces the signal', () => {
		const host = document.body.appendChild(document.createElement('div'));
		const view = (v: string) => html`<prop-part-target .level=${v}></prop-part-target>`;
		render(view('p1'), host);
		const target = host.querySelector('prop-part-target') as PropTarget;
		const signal = target.level;
		render(view('p2'), host);
		expect(target.level).toBe(signal);
		expect(signal.get()).toBe('p2');
	});

	it('a bound signal is followed: each change sets the property signal', async () => {
		const s = state('s0');
		const { target } = mount(() => html`<prop-part-target .level=${s}></prop-part-target>`);
		expect(target.level.get()).toBe('s0');
		s.set('s1');
		await whenFlushed();
		expect(target.level.get()).toBe('s1');
	});

	it('a computed source is followed too', async () => {
		const s = state('s0');
		const { target } = mount(() => html`<prop-part-target .level=${computed(() => s.get() + '!')}></prop-part-target>`);
		s.set('s1');
		await whenFlushed();
		expect(target.level.get()).toBe('s1!');
	});

	it('the property signal is writable independently of the source (one-way)', async () => {
		const s = state('s0');
		const { target } = mount(() => html`<prop-part-target .level=${s}></prop-part-target>`);
		target.level.set('t1');
		await whenFlushed();
		expect(s.get()).toBe('s0');
	});

	it('stops following the source when torn down', async () => {
		const s = state('s0');
		const { host, target } = mount(() => html`<prop-part-target .level=${s}></prop-part-target>`);
		unmount(host);
		s.set('s1');
		await whenFlushed();
		expect(target.level.get()).toBe('s0');
	});
});

describe('PropertyPart with a plain property', () => {
	it('assigns the value', () => {
		const { target } = mount(() => html`<prop-part-target .plain=${'p1'}></prop-part-target>`);
		expect(target.plain).toBe('p1');
	});

	it('a bound signal is followed and its value assigned', async () => {
		const s = state('s0');
		const { target } = mount(() => html`<prop-part-target .plain=${s}></prop-part-target>`);
		expect(target.plain).toBe('s0');
		s.set('s1');
		await whenFlushed();
		expect(target.plain).toBe('s1');
	});
});
