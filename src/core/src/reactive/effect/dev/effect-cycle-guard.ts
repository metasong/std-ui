// Cycle guard for `effect()`: detects effects that keep re-triggering each other (A writes what B
// reads, B writes what A reads) and throws instead of freezing the page in an endless microtask loop.
// See `../effect-cycles.md`.

/** Identity of a guarded effect (any object). */
type Watcher = object;
/** Where an effect came from: its creation stack, or (capture off) its body for a source snippet. */
type Origin = Error | string | ((...args: never[]) => void);

/**
 * Dev switch: capture a creation stack for every effect (default on). `new Error()` costs ~7us per
 * effect, which adds up with thousands of effects. Turn off with
 * `globalThis.__STD_UI_EFFECT_STACKS__ = false` (read on each `effect()` call, so it can be toggled
 * at runtime). Cycle errors then show the start of the effect body instead of a stack.
 */
function captureStacks(): boolean {
	return (globalThis as { __STD_UI_EFFECT_STACKS__?: boolean }).__STD_UI_EFFECT_STACKS__ !== false;
}
import { Signal } from 'signal-polyfill';

/**
 * DEV only (built in `scheduler.ts` only when `DEV` is on, so release builds drop it): remembers where each
 * live effect came from, so the error for a cycle can name it:
 * - by default its creation site, captured as an `Error` (V8 formats `.stack` lazily; about 7us per effect);
 * - by its `name`, when `effect(fn, null, { name })` gave one (no stack captured; used by library internals);
 * - by the start of its body, when stack capture is switched off (`__STD_UI_EFFECT_STACKS__ = false`).
 * Its tracked body is also kept, so the error can list the signals the effect reads, with their values.
 * All of this is turned into text only when the error is built.
 *
 * Example of the error thrown in dev (frames point at where each `effect(...)` was created; the
 * second effect has a `name` instead of a stack):
 *
 * ```
 * Error: effect re-ran more than 100 times in a row: probably a cycle between effects that write
 * signals each other reads.
 * Effect that hit the limit:
 *   - ran 100x, created at:
 *     at setupTodos (todo-section.ts:23:5)
 *     at connect (todo-section.ts:12:3)
 *     reads: state(101), state(100)
 * Other effects re-running in the same chain:
 *   - ran 100x, created at:
 *     effect "signal binding (child-part)"
 *     reads: computed, state(100)
 * ```
 */
export class EffectOrigins {
	/** Creation-site `Error` (or the effect body, when stack capture is off) of each live effect. */
	readonly origins = new Map<Watcher, Origin>();
	/** Tracked body of each live effect, to list the signals it reads when a cycle is reported. */
	readonly bodies = new Map<Watcher, Signal.State<unknown> | Signal.Computed<unknown>>();
	/** Watchers whose `bodies` entry is the one signal they read, not a computed body to introspect. */
	readonly direct = new Set<Watcher>();

	/** Remembers where `watcher`'s effect was created. `reads` is the effect's tracked body, or,
	 *  with `direct`, the one signal it watches (`watchSignal()`). */
	register(watcher: Watcher, action: (...args: never[]) => void, name: string | undefined, reads: Signal.State<unknown> | Signal.Computed<unknown>, direct = false): void {
		this.origins.set(watcher, name ?? (captureStacks() ? new Error() : action));
		this.bodies.set(watcher, reads);
		if (direct) this.direct.add(watcher);
	}

	unregister(watcher: Watcher): void {
		this.origins.delete(watcher);
		this.bodies.delete(watcher);
		this.direct.delete(watcher);
	}
}

/** DEV only. A module-level function, not a method: class methods survive minification even when
 *  unreachable, so the long message text would ship in release builds. */
export function describeCycle(
	limit: number,
	runs: ReadonlyMap<Watcher, number>,
	{ origins, bodies, direct }: EffectOrigins,
	offender: Watcher,
): string {
	const suspects = [...runs].filter(([w, n]) => w !== offender && n > 1);
	const fmt = (w: Watcher, n: number): string => `  - ran ${n}x, created at:\n${originOf(origins.get(w))}\n    reads: ${readsOf(bodies.get(w), direct.has(w))}`;
	return [
		`effect re-ran more than ${limit} times in a row: probably a cycle between effects that write signals each other reads.`,
		`Effect that hit the limit:`,
		fmt(offender, limit),
		...(suspects.length
			? [`Other effects re-running in the same chain:`, ...suspects.map(([w, n]) => fmt(w, n))]
			: []),
	].join('\n');
}

/** The signals an effect currently reads, with their values: a counter that keeps climbing points at the cycle. */
function readsOf(body: Signal.State<unknown> | Signal.Computed<unknown> | undefined, direct: boolean): string {
	if (!body) return '(unknown)';
	try {
		// `introspectSources` only takes a consumer, so a `State` is always the direct case.
		const sources = direct || body instanceof Signal.State ? [body] : Signal.subtle.introspectSources(body);
		if (!sources.length) return '(none)';
		return sources.slice(0, 8).map((s) => {
			if (!(s instanceof Signal.State)) return 'computed';
			let text: string;
			try { text = String(Signal.subtle.untrack(() => s.get())); } catch { text = '?'; }
			return `state(${text.length > 40 ? text.slice(0, 40) + '...' : text})`;
		}).join(', ') + (sources.length > 8 ? `, +${sources.length - 8} more` : '');
	} catch {
		return '(unavailable)';
	}
}

/** First stack frames outside the signal core / dev helpers, i.e. the user's `effect(...)` call site. */
function originOf(origin: Origin | undefined): string {
	if (typeof origin === 'string') return `    effect "${origin}"`;
	if (typeof origin === 'function') {
		// Stack capture was off: show the start of the effect body instead (built only now, on error).
		return `    (stack capture off) ${origin.toString().replace(/\s+/g, ' ').slice(0, 160)}`;
	}
	const error = origin;
	if (!error?.stack) return '    (unknown)';
	return error.stack
		.split('\n')
		.slice(1)
		.filter((l) => !/\/reactive\/effect\/(?:main|effect|watch-signal|scheduler|dev\/effect-cycle-guard)\.ts/.test(l))
		.slice(0, 3)
		.join('\n');
}
