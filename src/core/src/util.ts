/**
 * Error for API misuse. Call as `throw usageError(DEV && 'detailed message')`: with `DEV` the constant `false`
 * the message expression folds away at the call site (a closure or helper building it would survive
 * minification), so release builds keep one shared short message instead of a string per site.
 * `context` (the API that was misused, e.g. `'bind'`, `'@attribute'`) is the only per-site part kept in release.
 */
export function usageError(dev: string | false, context: string): Error {
	return new Error(dev || `std-ui ${context}: invalid usage (use development build for details)`);
}

/**
 * Tracked read of a signal at `depth`: `'deep'` is `deep()` and a number `n` is `deep(n)`, when the signal has
 * one (a store node, so nested changes are tracked); otherwise - or for `'value'` - its `get()` is used.
 * Duck-typed so core has no dependency on store.
 */
export function readSignal(signal: { get(): unknown }, depth: 'value' | 'deep' | number = 'deep'): unknown {
	const deep = depth === 'value' ? undefined : (signal as { deep?: (levels?: number) => unknown }).deep;
	return typeof deep === 'function' ? deep.call(signal, typeof depth === 'number' ? depth : undefined) : signal.get();
}

/** `maxCount` -> `max-count`. */
export function kebab(name: string): string {
	return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}
