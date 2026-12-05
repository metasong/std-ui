import { computed, state, subtle, type SignalOptions } from '@std-ui/core';
import { createSourceCheck } from './status.js';
import { toSignalParams } from './to-signal-params.js';
import { toSubscribable } from './subscribable.js';
import type { ToSignal, ToSignalOptions, ToSignalSource, ToSignalWithRefresh, Unsubscribable } from './types.js';

const enum Kind { Value, Error }
type State<T> = { kind: Kind.Value; value: T } | { kind: Kind.Error; error: unknown };

export function toSignal<T>(source: ToSignalSource<T>): ToSignal<T | undefined>;
export function toSignal<T, const U extends T | null | undefined>(
	source: ToSignalSource<T>,
	options: ToSignalOptions<T, U> & { initialValue: U },
): ToSignal<T | U>;
export function toSignal<T>(
	source: ToSignalSource<T>,
	options: ToSignalOptions<T, undefined>,
): ToSignal<T | undefined>;
/**
 * Params form: `params` is tracked, `source` is not. `source` gets the params snapshot and an
 * `abortSignal` aborted when params change or on `dispose()`, so it may be `async` and read signals
 * freely. `params` returning `null`/`undefined` means "no source right now".
 */
export function toSignal<P, T>(
	params: () => P | null | undefined,
	source: (params: P, ctx: { abortSignal: AbortSignal }) => ToSignalSource<T>,
): ToSignalWithRefresh<T | undefined>;
export function toSignal<P, T, const U extends T | null | undefined>(
	params: () => P | null | undefined,
	source: (params: P, ctx: { abortSignal: AbortSignal }) => ToSignalSource<T>,
	options: ToSignalOptions<T, U> & { initialValue: U },
): ToSignalWithRefresh<T | U>;
export function toSignal<P, T>(
	params: () => P | null | undefined,
	source: (params: P, ctx: { abortSignal: AbortSignal }) => ToSignalSource<T>,
	options: ToSignalOptions<T, undefined>,
): ToSignalWithRefresh<T | undefined>;
export function toSignal(
	first: unknown,
	second?: unknown,
	third?: unknown,
): ToSignal<unknown> {
	subtle.assertNotInReactiveContext('toSignal()');
	// A source is never a function, so a function first argument selects the params form.
	if (typeof first === 'function') {
		return toSignalParams(
			first as () => unknown,
			second as Parameters<typeof toSignalParams>[1],
			(third ?? {}) as ToSignalOptions<unknown, unknown>,
		);
	}
	return toSignalSource(first as ToSignalSource<unknown>, (second ?? {}) as ToSignalOptions<unknown, unknown>);
}

function toSignalSource<T, U>(
	source: ToSignalSource<T>,
	options: ToSignalOptions<T, U>,
): ToSignal<T | U | undefined> {
	const userEquals = options.equals ?? Object.is;
	const initial: State<T | U | undefined> = { kind: Kind.Value, value: options.initialValue };
	const cell = state<State<T | U | undefined>>(initial, {
		// Spread forwards `watched`/`unwatched` hooks; their `this` is the internal cell, not the T-typed signal.
		...(options as SignalOptions<unknown>),
		// The initial value is type `U`, not `T`, so never hand it to the user's `equals`.
		equals: (a, b) =>
			a !== initial && b !== initial &&
			a.kind === Kind.Value && b.kind === Kind.Value && userEquals(a.value as T, b.value as T),
	});

	const loading = state(true);
	let sub: Unsubscribable | undefined;
	let disposed = false;
	const dispose = (): void => {
		if (disposed) return;
		disposed = true;
		sub?.unsubscribe();
		loading.set(false);
	};

	// Register first so a throwing subscribe still has teardown wired.
	options.onCleanup?.(dispose);

	subtle.untrack(() => {
		const observable = toSubscribable(source);
		const result = observable.subscribe({
			next: value => {
				if (disposed) return;
				cell.set({ kind: Kind.Value, value });
				loading.set(false);
			},
			error: error => {
				if (disposed) return;
				cell.set({ kind: Kind.Error, error });
				dispose();
			},
			complete: dispose,
		});
		sub = result;
		if (disposed) result.unsubscribe();
	});

	const read = computed<T | U | undefined>(() => {
		const current = cell.get();
		if (current.kind === Kind.Error) throw current.error;
		return current.value;
	});

	const sourceCheck = createSourceCheck(
		() => {
			const current = cell.get();
			return current.kind === Kind.Error ? { cause: current.error } : undefined;
		},
		() => loading.get(),
	);
	return Object.assign(read, { check: sourceCheck, dispose }) as ToSignal<T | U | undefined>;
}
