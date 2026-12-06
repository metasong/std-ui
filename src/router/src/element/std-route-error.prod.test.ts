import { afterAll, beforeAll, expect, it, vi } from 'vitest';
import { createMemoryNavigation } from '../dev/index.js';
import type { StdRouter } from './std-router.js';

// DEV is read once at module load, so flip the flag before importing the router.
beforeAll(async () => {
	(globalThis as { __STD_UI_DEV__?: boolean }).__STD_UI_DEV__ = false;
	await import('./index.js');
});
afterAll(() => {
	delete (globalThis as { __STD_UI_DEV__?: boolean }).__STD_UI_DEV__;
});

it('shows a generic message without the stack in production', async () => {
	vi.spyOn(console, 'error').mockImplementation(() => {});
	const el = document.createElement('std-router') as StdRouter;
	el.navigation = createMemoryNavigation('/');
	el.routes = [
		{
			path: '/',
			template: document.createElement('template'),
			load: () => {
				throw new Error('secret internals');
			},
		},
	];
	el.appendChild(document.createElement('std-outlet'));
	document.body.appendChild(el);
	await new Promise((r) => setTimeout(r, 0));
	await new Promise((r) => setTimeout(r, 0));
	const err = el.querySelector('std-route-error')!;
	expect(err).not.toBeNull();
	expect(err.hasAttribute('dev')).toBe(false);
	const text = err.shadowRoot!.textContent!;
	expect(text).toContain('Something went wrong');
	expect(text).not.toContain('secret internals');
	expect(err.shadowRoot!.querySelector('pre')).toBeNull();
});
