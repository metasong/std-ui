// Demo + test: one `open` field mirrored to several host attributes via `reflectTo`.
import { describe, expect, it } from 'vitest';
import { attribute, tag, UIElement } from '../../ui-element.js';
import { state } from '../../../reactive/index.js';

function flush(): Promise<void> {
	return new Promise(resolve => queueMicrotask(() => queueMicrotask(resolve)));
}

describe('@attribute({ reflectTo }) ', () => {
	@tag('reflect-to-disclosure')
	class Disclosure extends UIElement {
		@attribute({
			type: Boolean,
			reflect: true, // true -> open="", false -> no attribute
			reflectTo: {
				'data-open': true, // field converter: true -> data-open="", false -> no attribute
				'aria-expanded': String, // built-in String: "true" / "false"
				'data-state': v => (v ? 'open' : 'closed'),
				hidden: v => (v ? null : ''), // null removes the attribute
			},
		})
		readonly open = state(false);
	}

	it('writes every target on connect and on each change', async () => {
		const el = document.createElement('reflect-to-disclosure') as Disclosure;
		document.body.appendChild(el);

		expect(el.hasAttribute('open')).toBe(false);
		expect(el.hasAttribute('data-open')).toBe(false);
		expect(el.getAttribute('aria-expanded')).toBe('false');
		expect(el.getAttribute('data-state')).toBe('closed');
		expect(el.getAttribute('hidden')).toBe('');

		el.open.set(true);
		await flush();
		expect(el.hasAttribute('open')).toBe(true);
		expect(el.getAttribute('data-open')).toBe('');
		expect(el.getAttribute('aria-expanded')).toBe('true');
		expect(el.getAttribute('data-state')).toBe('open');
		expect(el.hasAttribute('hidden')).toBe(false);
		el.remove();
	});

	it('parses only `open` back; reflectTo names are write-only', () => {
		const el = document.createElement('reflect-to-disclosure') as Disclosure;
		document.body.appendChild(el);

		el.setAttribute('aria-expanded', 'true');
		expect(el.open.get()).toBe(false);

		el.setAttribute('open', '');
		expect(el.open.get()).toBe(true);
		expect(el.getAttribute('aria-expanded')).toBe('true');
		el.remove();
	});

	it('works without `reflect: true`', () => {
		@tag('reflect-to-only')
		class Only extends UIElement {
			@attribute({ type: Boolean, reflectTo: { 'aria-pressed': String } }) readonly on = state(true);
		}
		const el = document.createElement('reflect-to-only') as Only;
		document.body.appendChild(el);

		expect(el.hasAttribute('on')).toBe(false);
		expect(el.getAttribute('aria-pressed')).toBe('true');
		el.remove();
	});
});
