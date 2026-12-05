import { computed, effect, state, subtle } from '@std-ui/core';
import { createSourceCheck } from './status.js';
import { toSubscribable } from './subscribable.js';
import type { ToSignalOptions, ToSignalSource, ToSignalWithRefresh } from './types.js';

type State = { ok: true; value: unknown } | { ok: false; error: unknown };

/**
 * Params form of `toSignal`. `params` runs in an effect, so the signals it reads drive
 * re-subscription; `source` runs untracked inside `subscribe`, so it may be async and read any signal.
 * The last good value is kept while a new source is pending (stale-while-revalidate) and an error
 * is cleared when `params` re-runs.
 */
export function toSignalParams(
	params: () => unknown,
	source: (params: unknown, ctx: { abortSignal: AbortSignal }) => ToSignalSource<unknown>,
	options: ToSignalOptions<unknown, unknown>,
): ToSignalWithRefresh<unknown> {
	const userEquals = options.equals ?? Object.is;
	const initial: State = { ok: true, value: options.initialValue };
	const cell = state<State>(initial, {
		equals: (a, b) => a !== initial && b !== initial && a.ok && b.ok && userEquals(a.value, b.value),
	});

	let lastValue: unknown = options.initialValue;
	let disposed = false;
	const loading = state(false);
	// Bumped by refresh(); read in the effect so it re-runs with the same params.
	const version = state(0);

	const stop = effect(onCleanup => {
		// Reset a stale error so a fresh source starts clean; keep the last good value.
		subtle.untrack(() => {
			if (!cell.peek().ok) cell.set({ ok: true, value: lastValue });
			loading.set(false);
		});

		let p: unknown;
		try {
			version.get();
			p = params(); // tracked: signals read here drive re-subscription
		} catch (error) {
			subtle.untrack(() => cell.set({ ok: false, error }));
			return;
		}
		if (p == null) return;

		subtle.untrack(() => {
			loading.set(true);
			const controller = new AbortController();
			let active = true;
			let unsub: (() => void) | undefined;
			const end = (): void => {
				if (!active) return;
				active = false;
				controller.abort();
				unsub?.();
			};
			onCleanup(end);
			try {
				const result = toSubscribable(source(p, { abortSignal: controller.signal })).subscribe({
					next: value => {
						if (!active) return;
						lastValue = value;
						cell.set({ ok: true, value });
						loading.set(false);
					},
					error: error => {
						if (!active) return;
						cell.set({ ok: false, error });
						loading.set(false);
						end();
					},
					complete: () => {
						if (active) loading.set(false);
						end();
					},
				});
				unsub = () => result.unsubscribe();
				if (!active) result.unsubscribe();
			} catch (error) {
				cell.set({ ok: false, error });
				loading.set(false);
			}
		});
	});

	const dispose = (): void => {
		if (disposed) return;
		disposed = true;
		stop();
		loading.set(false);
	};
	options.onCleanup?.(dispose);

	const read = computed<unknown>(() => {
		const current = cell.get();
		if (!current.ok) throw current.error;
		return current.value;
	});

	const sourceCheck = createSourceCheck(
		() => {
			const current = cell.get();
			return current.ok ? undefined : { cause: current.error };
		},
		() => loading.get(),
	);
	const refresh = (): void => {
		if (!disposed) version.update(v => v + 1);
	};
	return Object.assign(read, { check: sourceCheck, dispose, refresh }) as ToSignalWithRefresh<unknown>;
}
