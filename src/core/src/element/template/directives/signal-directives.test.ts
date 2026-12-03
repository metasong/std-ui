import { describe, expect, it } from 'vitest';
import { state } from '../../../reactive/index.js';
import { whenFlushed } from '../../../reactive/effect/scheduler.js';
import { AttributePart, ChildPart } from '../parts/index.js';
import { PropertyPart } from '../custom-attributes/property/property-part.js';
import { raw } from '../parts/raw-value.js';
import { Directive, ResolvingDirective, directive, type DirectivePart } from './directive.js';
import { classMap } from './class-map/index.js';
import { styleMap } from './style-map/index.js';
import { unsafeHtml } from './unsafe-html/index.js';

describe('classMap with signals', () => {
	it('follows a signal value inside the map', async () => {
		const el = document.createElement('div');
		const part = new AttributePart(el, 'class');
		const active = state(false);
		part.update([classMap({ active, fixed: true })]);
		expect(el.classList.contains('active')).toBe(false);
		expect(el.classList.contains('fixed')).toBe(true);
		active.set(true);
		await whenFlushed();
		expect(el.classList.contains('active')).toBe(true);
		active.set(false);
		await whenFlushed();
		expect(el.classList.contains('active')).toBe(false);
		expect(el.classList.contains('fixed')).toBe(true);
	});

	it('follows a signal holding the whole map and keeps static classes', async () => {
		const el = document.createElement('div');
		const part = new AttributePart(el, 'class', ['', ' base']);
		const map = state<Record<string, boolean>>({ a: true });
		part.update([classMap(map)]);
		expect([...el.classList].sort()).toEqual(['a', 'base']);
		map.set({ b: true });
		await whenFlushed();
		expect([...el.classList].sort()).toEqual(['b', 'base']);
	});

	it('follows a signal holding an array, and signals inside an array', async () => {
		const el = document.createElement('div');
		const part = new AttributePart(el, 'class');
		const list = state<string[]>(['a', 'b c']);
		part.update([classMap(list)]);
		expect([...el.classList].sort()).toEqual(['a', 'b', 'c']);
		list.set(['a']);
		await whenFlushed();
		expect([...el.classList]).toEqual(['a']);

		const el2 = document.createElement('div');
		const part2 = new AttributePart(el2, 'class');
		const kind = state('x');
		part2.update([classMap(['btn', kind])]);
		expect([...el2.classList].sort()).toEqual(['btn', 'x']);
		kind.set('y');
		await whenFlushed();
		expect([...el2.classList].sort()).toEqual(['btn', 'y']);
	});

	it('stops following when the map turns plain, and after disconnect()', async () => {
		const el = document.createElement('div');
		const part = new AttributePart(el, 'class');
		const on = state(true);
		part.update([classMap({ x: on })]);
		part.update([classMap({ x: false })]);
		on.set(true);
		await whenFlushed();
		expect(el.classList.contains('x')).toBe(false);

		part.update([classMap({ y: on })]);
		part.disconnect();
		on.set(false);
		await whenFlushed();
		expect(el.classList.contains('y')).toBe(true);
	});
});

describe('styleMap with signals', () => {
	it('follows a signal value and removes the property on null', async () => {
		const el = document.createElement('div');
		const part = new AttributePart(el, 'style');
		const color = state<string | null>('red');
		part.update([styleMap({ color, display: 'block' })]);
		expect(el.style.color).toBe('red');
		color.set('blue');
		await whenFlushed();
		expect(el.style.color).toBe('blue');
		color.set(null);
		await whenFlushed();
		expect(el.style.color).toBe('');
		expect(el.style.display).toBe('block');
	});

	it('follows a signal holding the whole map', async () => {
		const el = document.createElement('div');
		const part = new AttributePart(el, 'style');
		const styles = state<Record<string, string>>({ color: 'red' });
		part.update([styleMap(styles)]);
		styles.set({ display: 'none' });
		await whenFlushed();
		expect(el.style.color).toBe('');
		expect(el.style.display).toBe('none');
	});
});

/** A directive that returns a value (as `unsafeHtml` does), so a signal change must reach the part's commit path. */
class EchoDirective extends ResolvingDirective {
	static disconnects = 0;
	update(_part: DirectivePart, text: string, suffix?: string) {
		return suffix === undefined ? text : text + suffix;
	}
	override disconnected(): void {
		EchoDirective.disconnects++;
	}
}
const echo = directive(EchoDirective);

/** The same, extending `Directive`: it gets exactly what it is given. */
class EchoRawDirective extends Directive {
	update(_part: DirectivePart, text: string) {
		return text;
	}
}
const echoRaw = directive(EchoRawDirective);

describe('ResolvingDirective', () => {
	it('commits the returned value in an attribute when a signal argument changes', async () => {
		const el = document.createElement('div');
		const part = new AttributePart(el, 'title');
		const text = state('a');
		part.update([echo(text)]);
		expect(el.getAttribute('title')).toBe('a');
		text.set('b');
		await whenFlushed();
		expect(el.getAttribute('title')).toBe('b');
	});

	it('commits in a child position and a property position', async () => {
		const container = document.createElement('div');
		const anchor = document.createComment('');
		container.append(anchor);
		const child = new ChildPart(anchor);
		const text = state('a');
		child.update([echo(text)]);
		expect(container.textContent).toBe('a');
		text.set('b');
		await whenFlushed();
		expect(container.textContent).toBe('b');

		const el = document.createElement('div');
		const prop = new PropertyPart(el, 'title');
		prop.update([echo(text)]);
		expect(el.title).toBe('b');
		text.set('c');
		await whenFlushed();
		expect(el.title).toBe('c');
	});

	it('follows several signals at once, and passes plain arguments through', async () => {
		const el = document.createElement('div');
		const part = new AttributePart(el, 'title');
		const text = state('a');
		const suffix = state('1');
		part.update([echo(text, suffix)]);
		expect(el.getAttribute('title')).toBe('a1');
		suffix.set('2');
		await whenFlushed();
		expect(el.getAttribute('title')).toBe('a2');
		text.set('b');
		await whenFlushed();
		expect(el.getAttribute('title')).toBe('b2');
	});

	it('re-applies on a host re-render with the same signal and a new plain argument', async () => {
		const el = document.createElement('div');
		const part = new AttributePart(el, 'title');
		const text = state('a');
		part.update([echo(text, '!')]);
		part.update([echo(text, '?')]);
		expect(el.getAttribute('title')).toBe('a?');
		text.set('b');
		await whenFlushed();
		expect(el.getAttribute('title')).toBe('b?');
	});

	it('stops following once the arguments turn plain, and on disconnect()', async () => {
		const el = document.createElement('div');
		const part = new AttributePart(el, 'title');
		const text = state('a');
		part.update([echo(text)]);
		part.update([echo('plain')]);
		text.set('b');
		await whenFlushed();
		expect(el.getAttribute('title')).toBe('plain');

		part.update([echo(text)]);
		const before = EchoDirective.disconnects;
		part.disconnect();
		text.set('c');
		await whenFlushed();
		expect(el.getAttribute('title')).toBe('b');
		expect(EchoDirective.disconnects).toBe(before + 1);
	});

	it('hands the signal itself to a plain Directive', () => {
		const el = document.createElement('div');
		const part = new AttributePart(el, 'title');
		const text = state('a');
		part.update([echoRaw(text as unknown as string)]);
		expect(el.getAttribute('title')).toBe(String(text));
	});
});

/** Records the arguments `update()` received, to see what the framework resolved. */
class ProbeDirective extends ResolvingDirective {
	static seen: unknown[][] = [];
	update(_part: DirectivePart, ...args: unknown[]) {
		ProbeDirective.seen.push(args);
		return 'x';
	}
}
const probe = directive(ProbeDirective);
const lastSeen = () => ProbeDirective.seen[ProbeDirective.seen.length - 1];

describe('raw() as a directive argument', () => {
	it('hands the signal itself over and does not follow it', async () => {
		ProbeDirective.seen = [];
		const part = new AttributePart(document.createElement('div'), 'title');
		const source = state(1);
		part.update([probe(raw(source))]);
		expect(lastSeen()[0]).toBe(source);
		source.set(2);
		await whenFlushed();
		expect(ProbeDirective.seen).toHaveLength(1);
	});

	it('resolves its neighbours but not the raw one', async () => {
		ProbeDirective.seen = [];
		const part = new AttributePart(document.createElement('div'), 'title');
		const source = state(1);
		const title = state('a');
		part.update([probe(title, raw(source), { s: raw(source), t: title })]);
		expect(lastSeen()).toEqual(['a', source, { s: source, t: 'a' }]);
		title.set('b');
		await whenFlushed();
		expect(lastSeen()[0]).toBe('b');
		expect(lastSeen()[1]).toBe(source);
	});
});

describe('unsafeHtml with a signal', () => {
	it('re-parses on change and stops after disconnect()', async () => {
		const container = document.createElement('div');
		const anchor = document.createComment('');
		container.append(anchor);
		const part = new ChildPart(anchor);
		const markup = state('<b>a</b>');
		part.update([unsafeHtml(markup)]);
		expect(container.innerHTML).toContain('<b>a</b>');
		markup.set('<i>b</i>');
		await whenFlushed();
		expect(container.innerHTML).toContain('<i>b</i>');
		expect(container.innerHTML).not.toContain('<b>');
		part.disconnect();
		markup.set('<u>c</u>');
		await whenFlushed();
		expect(container.innerHTML).not.toContain('<u>');
	});
});
