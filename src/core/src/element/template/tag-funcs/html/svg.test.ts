import { describe, expect, it } from 'vitest';
import { t } from './index.js';
import { svg } from './svg.js';
import { render } from '../../render.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const XHTML_NS = 'http://www.w3.org/1999/xhtml';

describe('svg``', () => {
	it('tags the result with type "svg" and captures strings/values', () => {
		const result = svg`<circle r=${3} />`;
		expect(result.type).toBe('svg');
		expect(result.values).toEqual([3]);
	});

	it('renders fragments inside a real <svg> in the SVG namespace', () => {
		const dot = (x: number) => svg`<circle r="2" cx="${x}" />`;
		const container = document.createElement('div');
		render(t`<svg viewBox="0 0 10 10">${[1, 2, 3].map(dot)}</svg>`, container);

		const circles = [...container.querySelectorAll('circle')];
		expect(circles).toHaveLength(3);
		for (const c of circles) {
			expect(c.namespaceURI).toBe(SVG_NS);
			expect(c instanceof SVGElement).toBe(true);
		}
	});

	it('binds attribute values in svg fragments', () => {
		const container = document.createElement('div');
		render(t`<svg>${svg`<circle cx="${7}" />`}</svg>`, container);
		expect(container.querySelector('circle')!.getAttribute('cx')).toBe('7');
	});

	it('leaves no wrapper <svg> around the fragment', () => {
		const container = document.createElement('div');
		render(t`<svg>${svg`<circle />`}</svg>`, container);
		expect(container.querySelectorAll('svg')).toHaveLength(1);
	});

	it('is needed: plain t`` fragments become HTMLUnknownElement even inside <svg>', () => {
		const container = document.createElement('div');
		render(t`<svg>${t`<circle />`}</svg>`, container);
		const circle = container.querySelector('circle')!;
		expect(circle.namespaceURI).toBe(XHTML_NS);
		expect(circle instanceof SVGElement).toBe(false);
	});

	it('plain t`` with a whole <svg> in one template needs no svg``', () => {
		const container = document.createElement('div');
		render(t`<svg><path d="M0 0L10 10" /></svg>`, container);
		expect(container.querySelector('path')!.namespaceURI).toBe(SVG_NS);
	});
});
