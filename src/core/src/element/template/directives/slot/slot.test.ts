import { describe, expect, it } from 'vitest';
import { slot } from './index.js';
import { render } from '../../render.js';
import { t } from '../../tag-funcs/html/index.js';
import { UIElement } from '../../../ui-element.js';
import { tag } from '../../../decorators/tag/index.js';
import { defineElement } from '../../../decorators/tag/define-element.js';
import { slotted } from '../../../decorators/query-slotted/slotted.decorator.js';
import { querySlotted } from '../../../decorators/query-slotted/query-slotted.decorator.js';
import { isSnapshotted, snapshotLightChildren } from '../../../decorators/query-slotted/slot-content.js';

function makeHost(inner: string): HTMLElement {
	const host = document.createElement('div');
	host.innerHTML = inner;
	snapshotLightChildren(host);
	return host;
}

describe('slot directive (light DOM)', () => {
	it('projects named and default content', () => {
		const host = makeHost('<h1 slot="title">T</h1><p>body</p>');
		host.replaceChildren(); // what a component's first render would clear
		render(t`<header>${slot('title')}</header><main>${slot()}</main>`, host, { host });
		expect(host.querySelector('header')!.firstElementChild!.outerHTML).toBe('<h1 slot="title">T</h1>');
		expect(host.querySelector('main')!.textContent).toBe('body');
	});

	it('renders fallback only when the slot is empty', () => {
		const host = makeHost('<h1 slot="title">T</h1>');
		host.replaceChildren();
		render(t`${slot('title', t`<i>x</i>`)}|${slot('footer', t`<small>f</small>`)}`, host, { host });
		expect(host.querySelector('i')).toBeNull();
		expect(host.querySelector('small')!.textContent).toBe('f');
	});

	it('keeps content stable across re-renders', () => {
		const host = makeHost('<p>body</p>');
		host.replaceChildren();
		const view = () => t`<main>${slot()}</main>`;
		render(view(), host, { host });
		const p = host.querySelector('p');
		render(view(), host, { host });
		expect(host.querySelector('p')).toBe(p);
		expect(host.querySelectorAll('p').length).toBe(1);
	});
});

describe('slot directive in a UIElement', () => {
	@tag('x-slot-split')
	@slotted()
	class Split extends UIElement {
		protected override template() {
			return () => t`${slot('start')}<hr>${slot()}`;
		}
	}

	const children = (el: Element) => [...el.children].map(c => c.outerHTML);

	it('projects the children an @slotted() element had when it connected', () => {
		const el = document.createElement('x-slot-split') as Split;
		el.innerHTML = '<p slot="start">a</p><p>b</p>';
		document.body.append(el);
		expect(children(el)).toEqual(['<p slot="start">a</p>', '<hr>', '<p>b</p>']);
		el.remove();
	});

	it('keeps the projected children in place across a reconnect', () => {
		const el = document.createElement('x-slot-split') as Split;
		el.innerHTML = '<p slot="start">a</p><p>b</p>';
		document.body.append(el);
		el.remove();
		document.body.append(el);
		expect(children(el)).toEqual(['<p slot="start">a</p>', '<hr>', '<p>b</p>']);
		el.remove();
	});

	it('shows the fallback, not its own rendered nodes, when it had no children', () => {
		@tag('x-slot-empty')
		@slotted()
		class Empty extends UIElement {
			protected override template() {
				return () => t`${slot('', t`<i>empty</i>`)}<hr>`;
			}
		}
		const el = document.createElement('x-slot-empty') as Empty;
		document.body.append(el);
		expect(children(el)).toEqual(['<i>empty</i>', '<hr>']);
		el.remove();
	});

	it('throws in dev when the host was never captured (class not @slotted())', () => {
		const host = document.createElement('div');
		host.innerHTML = '<p>lost</p>';
		expect(() => render(t`${slot()}`, host, { host })).toThrow(/<div> uses slot\(\) but its children were not captured/);
	});

	it('works without decorators: slotted()(Class) before defineElement()', () => {
		class Plain extends UIElement {
			protected override template() {
				return () => t`<b>${slot()}</b>`;
			}
		}
		defineElement('x-slot-plain', slotted()(Plain));
		const el = document.createElement('x-slot-plain');
		el.innerHTML = '<i>x</i>';
		document.body.append(el);
		expect(el.innerHTML).toContain('<b><i>x</i>');
		el.remove();
	});

	it('@querySlotted also captures, so slot() works with it alone', () => {
		@tag('x-slot-query')
		class Query extends UIElement {
			@querySlotted<HTMLElement>({ selector: '*' }) items!: HTMLElement[];
			protected override template() {
				return () => t`<main>${slot()}</main>`;
			}
		}
		const el = document.createElement('x-slot-query') as Query;
		el.innerHTML = '<p>a</p>';
		document.body.append(el);
		expect(el.querySelector('main > p')).not.toBeNull();
		expect(el.items.map(n => n.textContent)).toEqual(['a']);
		el.remove();
	});

	it('does not capture the children of a shadow-DOM host', () => {
		@tag('x-slot-shadow')
		class Shadow extends UIElement {
			static override shadowRootOptions = { mode: 'open' } as const;
			@querySlotted() items!: Node[];
			protected override template() {
				return () => t`<slot></slot>`;
			}
		}
		const el = document.createElement('x-slot-shadow') as Shadow;
		el.innerHTML = '<p>a</p>';
		document.body.append(el);
		expect(isSnapshotted(el)).toBe(false);
		el.remove();
	});
});
