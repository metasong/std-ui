// Naming: `s` is the source signal, `t` the signal held by the element property; values 's0', 't0', 's1'...
import { afterEach, describe, expect, it } from 'vitest';
import { t as html } from '../../tag-funcs/html/index.js';
import { render, unmount } from '../../render.js';
import { whenFlushed } from '../../../../reactive/effect/scheduler.js';
import { state, type State } from '../../../../reactive/index.js';
import { link } from './index.js';

class LinkTarget extends HTMLElement {
	level: State<string> = state('t0');
}
customElements.define('link-test-target', LinkTarget);

// Parts update after the fragment is inserted; a custom element is only upgraded (so level exists) once it is in the live document.
const connectedHost = () => document.body.appendChild(document.createElement('div'));

const mount = (view: () => ReturnType<typeof html>) => {
	const host = connectedHost();
	render(view(), host);
	return { host, target: host.querySelector('link-test-target') as LinkTarget };
};

afterEach(() => {
	document.body.textContent = '';
});

describe('link directive', () => {
	it('links both ways by default', async () => {
		const s = state('s0');
		const { target } = mount(() => html`<link-test-target .level=${link(s)}></link-test-target>`);
		expect(target.level.get()).toBe('s0');
		s.set('s1');
		await whenFlushed();
		expect(target.level.get()).toBe('s1');
		target.level.set('t2');
		await whenFlushed();
		expect(s.get()).toBe('t2');
	});

	it('twoWay: false keeps it one-way', async () => {
		const s = state('s0');
		const { target } = mount(() => html`<link-test-target .level=${link(s, { twoWay: false })}></link-test-target>`);
		target.level.set('t1');
		await whenFlushed();
		expect(s.get()).toBe('s0');
	});

	it('convert without convertBack stays one-way', async () => {
		const s = state('s0');
		const { target } = mount(() => html`<link-test-target .level=${link(s, { convert: v => v + '!' })}></link-test-target>`);
		target.level.set('t1');
		await whenFlushed();
		expect(s.get()).toBe('s0');
	});

	it('does not relink on re-render, so a cut stays cut', async () => {
		const s = state('s0');
		const host = connectedHost();
		const view = () => html`<link-test-target .level=${link(s, { cut: { toTarget: 'source' } })}></link-test-target>`;
		render(view(), host);
		const target = host.querySelector('link-test-target') as LinkTarget;
		s.set('s1');
		await whenFlushed();
		expect(target.level.get()).toBe('s0');
		render(view(), host);
		await whenFlushed();
		expect(target.level.get()).toBe('s0');
	});

	it('an inline convert is not a relink, and the latest one is used', async () => {
		const s = state('s0');
		const host = connectedHost();
		const view = (suffix: string) =>
			html`<link-test-target .level=${link(s, { convert: v => v + suffix })}></link-test-target>`;
		render(view('!'), host);
		const target = host.querySelector('link-test-target') as LinkTarget;
		expect(target.level.get()).toBe('s0!');
		render(view('?'), host);
		s.set('s1');
		await whenFlushed();
		expect(target.level.get()).toBe('s1?');
	});

	it('unlinks when the binding is torn down', async () => {
		const s = state('s0');
		const { host, target } = mount(() => html`<link-test-target .level=${link(s)}></link-test-target>`);
		unmount(host);
		s.set('s1');
		await whenFlushed();
		expect(target.level.get()).toBe('s0');
	});

	it('throws in dev when the property is not a writable signal', () => {
		const s = state('s0');
		expect(() => mount(() => html`<div .level=${link(s)}></div>`)).toThrow(/not a writable signal/);
	});
});
