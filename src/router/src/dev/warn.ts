import { DEV } from './flag.js';

const warned = new Set<string>();

/** DEV only: nothing matched, which renders an empty outlet. Usually a missing route or `base` mismatch. */
export function warnNotFound(pathname: string): void {
	if (!DEV || warned.has(pathname)) return;
	warned.add(pathname);
	console.warn(
		`@std-ui/router: no route matches "${pathname}". Add a route for it, or a catch-all (path="*") to handle not-found.`,
	);
}
