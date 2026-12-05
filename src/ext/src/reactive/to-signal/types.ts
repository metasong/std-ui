import type { Computed, SignalOptions } from '@std-ui/core';
import type { SourceCheck } from './status.js';

/** Minimal observer contract (structurally compatible with RxJS `Partial<Observer<T>>`). */
export interface PartialObserver<T> {
	next?: (value: T) => void;
	error?: (error: unknown) => void;
	complete?: () => void;
}

export interface Unsubscribable {
	unsubscribe(): void;
}

/** Minimal Observable-like source. RxJS `Observable`s, Svelte stores, etc. satisfy it structurally. */
export interface Subscribable<T> {
	subscribe(observer: PartialObserver<T>): Unsubscribable;
}

/** Objects exposing `[Symbol.observable]()` or `'@@observable'()` (RxJS interop). */
export interface InteropObservable<T> {
	'@@observable': () => Subscribable<T>;
}

export type ToSignalSource<T> = Subscribable<T> | InteropObservable<T> | PromiseLike<T>;

export interface ToSignalOptions<T, U = undefined> extends SignalOptions<T> {
	/** Value read before the source produces its first value. Defaults to `undefined`. */
	initialValue?: U;
	/**
	 * Registers teardown. Pass an `effect`'s `onCleanup` or any `(fn) => disposers.push(fn)`.
	 * The subscription is also released automatically when the source completes or errors.
	 */
	onCleanup?: (cleanup: () => void) => void;
}

/**
 * The signal returned by `toSignal`: callable read (throws after a source error) + `peek()` + `dispose()`, plus
 * `check`: its `errors` / `pending` / `valid` never throw, so consumers can branch without `try/catch`.
 * It is the same path `check()` exposes, so `sig.check.errors` reads alike before and after `.with(check)`.
 */
export type ToSignal<V> = Computed<V> & {
	/** Source-only status; `check()` upgrades this object in place and merges it into its own members. */
	check: SourceCheck;
	/** Stops listening: unsubscribes (observable) or ignores the late result (promise). Keeps the last value. */
	dispose(): void;
};

/** Params form of `toSignal`: adds `refresh()` to run `source` again with the same params. */
export type ToSignalWithRefresh<V> = ToSignal<V> & {
	/** Aborts the current subscription and subscribes to `source(params)` again; keeps the last value meanwhile. */
	refresh(): void;
};
