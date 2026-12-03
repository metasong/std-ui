import { describe, expect, it } from 'vitest';
import { render, state, t } from '@std-ui/core';
import { whenFlushed } from '../../../../../../core/src/reactive/effect/scheduler.js';
import '../register.js';

function mount(result: ReturnType<typeof t>): HTMLElement {
	const container = document.createElement('div');
	render(result, container);
	return container.firstElementChild as HTMLElement;
}

describe('class.name / style.prop bindings', () => {
	it('toggles one class and sets/removes one style property', () => {
		const el = mount(t`<div class="base" class.active=${true} style.--gap=${'4px'} style.color="${'red'}"></div>`);
		expect(el.classList.contains('base')).toBe(true);
		expect(el.classList.contains('active')).toBe(true);
		expect(el.style.color).toBe('red');
		expect(el.style.getPropertyValue('--gap')).toBe('4px');
	});

	it('updates when the value changes and leaves other entries alone', () => {
		const container = document.createElement('div');
		const view = (on: boolean, color: string | null) =>
			t`<div class="base" class.active=${on} style.color=${color} style="display: block"></div>`;
		render(view(true, 'red'), container);
		const el = container.firstElementChild as HTMLElement;
		expect(el.classList.contains('active')).toBe(true);

		render(view(false, null), container);
		expect(el.classList.contains('active')).toBe(false);
		expect(el.classList.contains('base')).toBe(true);
		expect(el.style.color).toBe('');
		expect(el.style.display).toBe('block');
	});

	it('honours a trailing !important instead of silently dropping the value', () => {
		const el = mount(t`<div style.color=${'red !important'} style.--x=${'1px!IMPORTANT'}></div>`);
		expect(el.style.getPropertyValue('color')).toBe('red');
		expect(el.style.getPropertyPriority('color')).toBe('important');
		expect(el.style.getPropertyValue('--x')).toBe('1px');
		expect(el.style.getPropertyPriority('--x')).toBe('important');
	});

	it('requires exactly one modifier as the entry', () => {
		expect(() => mount(t`<div class.a.b=${1}></div>`)).toThrow(/exactly one entry/);
		expect(() => mount(t`<div style.color:red=${1}></div>`)).toThrow(/exactly one entry/);
	});

	it('requires class.name to be a single interpolation with no static text', () => {
		expect(() => mount(t`<div class.active="x${1}"></div>`)).toThrow(/exactly one interpolation/);
	});

	it('joins static text and several interpolations in style.prop', () => {
		const el = mount(t`<div style.margin="${1}px ${2}px" style.--x="a${null}b"></div>`);
		expect(el.style.margin).toBe('1px 2px');
		expect(el.style.getPropertyValue('--x')).toBe('ab');
	});

	it('leaves a whole-attribute `class=${x}` as a plain attribute', () => {
		const el = mount(t`<div class=${'a b'}></div>`);
		expect(el.getAttribute('class')).toBe('a b');
	});
});

describe('class.name / style.prop bindings with signals', () => {
	it('follows signals and patches only the bound entry', async () => {
		const on = state(false);
		const color = state<string | null>('red');
		const el = mount(t`<div class="base" class.active=${on} style.color=${color} style="display: block"></div>`);
		expect(el.classList.contains('active')).toBe(false);
		expect(el.style.color).toBe('red');
		on.set(true);
		color.set(null);
		await whenFlushed();
		expect(el.classList.contains('active')).toBe(true);
		expect(el.style.color).toBe('');
		expect(el.classList.contains('base')).toBe(true);
		expect(el.style.display).toBe('block');
	});

	it('follows every signal in a mixed style.prop value', async () => {
		const a = state(1);
		const b = state(2);
		const el = mount(t`<div style.margin="${a}px ${b}px" style="display: block"></div>`);
		expect(el.style.margin).toBe('1px 2px');
		a.set(3);
		b.set(4);
		await whenFlushed();
		expect(el.style.margin).toBe('3px 4px');
		expect(el.style.display).toBe('block');
	});
});
