// Side-effect runner: `effect()`. Re-runs are microtask-batched (see `./scheduler.ts`). Built on
// `Signal.subtle.Watcher` + `Signal.Computed` from `signal-polyfill`. Not part of the TC39 proposal.

import { Signal } from 'signal-polyfill';
import { untrack, Watcher } from '../signal/tracking.js';
import { cycleGuard, dequeue, enqueue, type Job } from './scheduler.js';

/**
 * Call inside an `effect()` body to register cleanup that runs before the next re-run, and on dispose.
 *
 * Design notes:
 * - Registration (not a returned function, not a 2nd `effect` argument) so the cleanup closes over
 *   locals created in the run (e.g. a timer id) and can be registered conditionally.
 * - May be called multiple times per run; every cleanup is kept (nothing is overwritten).
 * - Cleanups run in reverse order (LIFO), so resources are released opposite to acquisition.
 * - If a cleanup throws, the remaining ones still run; the first error is rethrown afterwards.
 * - Cleanups registered in a run apply only to that run; the list resets before each re-run.
 */
export type OnCleanup = (cleanup: () => void) => void;

/** @internal Use through `effect()`; `retarget()` is for library code that re-runs one effect with a new body. */
export class Effect implements Job {
	#cleanups: Array<() => void> | null = null;
	#disposed = false;
	#action: (onCleanup: OnCleanup) => void;
	readonly #after: (() => void) | null;
	readonly #watcher: Watcher;
	readonly #name: string | undefined;
	// Runs inside a `Signal.Computed`, which tracks reads. A watcher notification only means "maybe
	// dirty": `get()` re-runs this only if a source really changed (equality cutoff), so cleanup +
	// action are skipped on false alarms.
	#ran = false;
	#body = this.#createBody();
	readonly #onCleanup: OnCleanup = fn => {
		(this.#cleanups ??= []).push(fn);
	};

	/** Use through `effect()`. Runs `action` before it returns, untracked for the creator, so creating one inside
	 *  an effect or computed does not subscribe that consumer.
	 *
	 *  @param action - The tracked body, run now and on every re-run. Receives `onCleanup`.
	 *  @param after - Run right after `action` on every run that executed it. Not tracked. `null` for none.
	 *  @param name - Labels this effect in cycle errors; pass a shared string literal, not one built per effect. */
	constructor(action: (onCleanup: OnCleanup) => void, after: (() => void) | null, name: string | undefined) {
		this.#action = action;
		this.#after = after;
		this.#name = name;
		// `notify` runs synchronously inside the writer's `set()` (reads/writes are forbidden there), so
		// it only schedules into the shared microtask flush: many synchronous writes, one re-run.
		this.#watcher = new Watcher(() => {
			if (!this.#disposed) enqueue(this);
		});
		cycleGuard.register(this, action, name, this.#body as Signal.Computed<unknown>);
		this.#watcher.watch(this.#body);
		// First run is synchronous so initial DOM sync isn't deferred a tick. Untracked, once, so an effect created
		// inside another effect or computed does not subscribe that one to this body (it would then carry an extra
		// dependency per nested effect, and the nested action could run during its dirty check). Later runs come
		// from the flush, see `run()`.
		untrack(() => this.run());
	}

	#createBody(): Signal.Computed<void> {
		return new Signal.Computed<void>(() => {
			this.#ran = true;
			this.#runCleanup();
			this.#action(this.#onCleanup);
		});
	}

	/**
	 * Replaces the body and runs it now, synchronously, with a fresh dependency list: the signals the old body read
	 * stop triggering this effect. For a consumer whose body is a new closure on every update (it may capture other
	 * signals) and would otherwise dispose and create an effect each time. Cleanups of the previous run still run
	 * first, as before any re-run. Does nothing once disposed. Safe to call inside another effect or computed: the
	 * run is untracked for the caller, as in the constructor.
	 */
	retarget(action: (onCleanup: OnCleanup) => void): void {
		if (this.#disposed) return;
		this.#watcher.unwatch(this.#body);
		this.#action = action;
		this.#body = this.#createBody();
		cycleGuard.register(this, action, this.#name, this.#body as Signal.Computed<unknown>);
		this.#watcher.watch(this.#body);
		// The old body's pending re-run (if any) is moot: the new body runs now, and a stale job would be counted as a re-run.
		dequeue(this);
		untrack(() => this.run());
	}

	/** Called by the constructor (inside `untrack`) and by the flush, which runs from a microtask with no active
	 *  consumer. Do not call it from inside an effect or computed: that consumer would subscribe to this body. */
	run(): void {
		if (this.#disposed) return;
		try {
			this.#body.get();
			// `afterAction` pairs with `monitoredAction`: skip it when the body was not re-run (false alarm).
			if (this.#ran) {
				this.#ran = false;
				this.#after?.();
			}
		} finally {
			// A watcher goes inert after it notifies; re-arm it for the next change.
			this.#watcher.watch();
		}
	}

	dispose = (): void => {
		if (this.#disposed) return;
		this.#disposed = true;
		dequeue(this);
		cycleGuard.unregister(this);
		this.#watcher.unwatch(this.#body);
		this.#runCleanup();
	};

	/** Runs cleanups LIFO, untracked; every one runs, the first error is rethrown afterwards. */
	#runCleanup(): void {
		const fns = this.#cleanups;
		if (!fns) return;
		this.#cleanups = null;
		untrack(() => {
			let failed = false;
			let firstError: unknown;
			for (let i = fns.length - 1; i >= 0; i--) {
				try {
					fns[i]();
				} catch (err) {
					if (!failed) { failed = true; firstError = err; }
				}
			}
			if (failed) throw firstError;
		});
	}
}

export interface EffectOptions {
	/**
	 * Diagnostic helper: Labels the effect in cycle errors and, in dev, replaces the creation stack (`new Error()`, about 7us per
	 * effect, against about 1.6us without). Use it for effects made by library internals, where a stack would only
	 * point inside the library, or in code creating many effects. Pass a string literal (shared), not one built per
	 * effect.
	 */
	name?: string;
}

/**
 * Runs `monitoredAction` immediately, then re-runs it (batched into a microtask) whenever any
 * signal/computed it read changes. Returns a `dispose()` that stops future re-runs and runs any
 * pending cleanup.
 *
 * The effect is referenced by every signal it read (and holds its closure), so it is never garbage-collected
 * on its own: call `dispose()` when the owner goes away. `UIElement` does this for its own effects on disconnect.
 *
 * Creating an effect inside another effect or computed is safe: the first run is untracked for the creator, so the
 * creator does not subscribe to this effect or to the signals it reads. The nested effect is not disposed with the
 * creator; dispose it yourself.
 *
 * @param monitoredAction - The tracked effect body, run initially and on every re-run. Receives
 * `onCleanup` to register cleanup that runs before the next re-run and on dispose.
 * @param afterAction - Optional callback run right after `monitoredAction` on every run (initial
 * and re-runs). Not dependency-tracked, so signals it reads won't trigger re-runs. Defaults to
 * `null`.
 * @param options - See {@link EffectOptions}.
 */
export function effect(
	monitoredAction: (onCleanup: OnCleanup) => void,
	afterAction: (() => void) | null = null,
	options: EffectOptions = {},
): () => void {
	return new Effect(monitoredAction, afterAction, options.name).dispose;
}
