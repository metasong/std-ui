import { afterEach, describe, expect, it, vi } from 'vitest';
import { tag, UIElement } from '@std-ui/core';
import { createMemoryNavigation } from '../dev/index.js';
import type { RouteDef } from '../types.js';
import './index.js';
import type { StdRouter } from './std-router.js';

@tag('rte-custom')
class Custom extends UIElement {
	error: unknown;
}
@tag('rte-page')
class Page extends UIElement {}
void Custom;
void Page;

const tick = () => new Promise((r) => setTimeout(r, 0));
const boom = () => {
	throw new Error('kaboom');
};

async function mount(routes: RouteDef[], url: string, errorElement?: string): Promise<StdRouter> {
	const el = document.createElement('std-router') as StdRouter;
	el.navigation = createMemoryNavigation(url);
	el.routes = routes;
	if (errorElement) el.setAttribute('error-element', errorElement);
	el.appendChild(document.createElement('std-outlet'));
	document.body.appendChild(el);
	await tick();
	await tick();
	return el;
}

afterEach(() => {
	document.body.innerHTML = '';
	vi.restoreAllMocks();
});

describe('default route error', () => {
	it('renders <std-route-error> with message and stack in dev', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		const el = await mount([{ path: '/', element: 'rte-page', load: boom }], '/');
		const err = el.querySelector('std-outlet > std-route-error') as (HTMLElement & { error: unknown }) | null;
		expect(err).not.toBeNull();
		expect((err!.error as Error).message).toBe('kaboom');
		expect(err!.hasAttribute('dev')).toBe(true);
		expect(err!.shadowRoot!.textContent).toContain('kaboom');
		expect(err!.shadowRoot!.querySelector('pre')!.textContent).toContain('Error: kaboom');
	});

	it('route errorElement wins over the router-wide one', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		const el = await mount([{ path: '/', element: 'rte-page', load: boom, errorElement: 'rte-custom' }], '/', 'rte-page');
		expect(el.querySelector('std-outlet > rte-custom')).not.toBeNull();
		expect(el.querySelector('std-route-error')).toBeNull();
	});

	it('<std-router error-element> overrides the built-in view and receives the error', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		const el = await mount([{ path: '/', element: 'rte-page', load: boom }], '/', 'rte-custom');
		const custom = el.querySelector('std-outlet > rte-custom') as Custom | null;
		expect(custom).not.toBeNull();
		expect((custom!.error as Error).message).toBe('kaboom');
		expect(el.querySelector('std-route-error')).toBeNull();
	});

	it('renders the fallback in the deepest outlet only', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		const el = await mount(
			[{ path: '/', element: 'rte-page', children: [{ path: 'child', element: 'rte-page', load: boom }] }],
			'/child',
		);
		const outer = el.querySelector('std-outlet')!;
		const inner = document.createElement('std-outlet');
		outer.querySelector('rte-page')!.appendChild(inner);
		await tick();
		expect(el.querySelectorAll('std-route-error')).toHaveLength(1);
		expect(inner.querySelector('std-route-error')).not.toBeNull();
	});

	it('renders nothing extra when navigation succeeds', async () => {
		const el = await mount([{ path: '/', element: 'rte-page' }], '/');
		expect(el.querySelector('rte-page')).not.toBeNull();
		expect(el.querySelector('std-route-error')).toBeNull();
	});
});
