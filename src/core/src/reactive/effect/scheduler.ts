// The shared microtask flush behind `effect()` and `watchSignal()`: a queue of jobs, the cycle guard, and
// `whenFlushed()`. A job is anything with `run()`; it enqueues itself when its `Watcher` is notified.

import { DEV } from '../../dev/flag.js';
import { describeCycle, EffectOrigins } from './dev/effect-cycle-guard.js';

/** Something the flush can re-run: an `Effect`, or a `SignalWatch`. */
export interface Job {
	run(): void;
}

/** Jobs pending a (microtask-batched) re-run. Swapped (not copied) by `flush()`. */
let pending = new Set<Job>();
let flushScheduled = false;

/** Max re-runs of one job within a single chain of consecutive flushes before we assume a cycle. */
const MAX_RERUNS_PER_CHAIN = 100;

/** Re-run counts for the current chain; cleared once a flush leaves nothing pending. */
const runs = new Map<Job, number>();

/** Built only in DEV (not `new` unconditionally) so release bundlers can drop the whole guard-diagnostics module. */
const origins: EffectOrigins | undefined = DEV ? new EffectOrigins() : undefined;

/** DEV only: remembers where `job` was created, so a cycle error can name it. */
export function trackOrigin(...args: Parameters<EffectOrigins['register']>): void {
	origins?.register(...args);
}

/** Forgets `job`'s re-run count and origin. Call from its dispose. */
export function forgetJob(job: Job): void {
	runs.delete(job);
	origins?.unregister(job);
}

/** Counts one re-run of `job` in this chain; throws (after dropping the queue) once it exceeds the limit. */
function countRun(job: Job): void {
	const n = (runs.get(job) ?? 0) + 1;
	if (n > MAX_RERUNS_PER_CHAIN) {
		const message = DEV ? describeCycle(MAX_RERUNS_PER_CHAIN, runs, origins!, job) : `effect re-ran more than ${MAX_RERUNS_PER_CHAIN} times (cycle?)`;
		pending.clear();
		runs.clear();
		throw new Error(message);
	}
	runs.set(job, n);
}

/** Queues `job` for the next flush (once, however many writes notified it). Call from a `Watcher` notify callback. */
export function enqueue(job: Job): void {
	if (pending.has(job)) return;
	pending.add(job);
	scheduleFlush();
}

/** Drops `job` from the queue, e.g. when it is disposed. */
export function dequeue(job: Job): void {
	pending.delete(job);
}

function scheduleFlush(): void {
	if (flushScheduled) return;
	flushScheduled = true;
	queueMicrotask(flush);
}

/** Resolvers of `whenFlushed()` promises, released once no flush is pending any more. */
let flushWaiters: Array<() => void> = [];

function releaseWaitersIfIdle(): void {
	if (flushScheduled || pending.size > 0) return;
	const waiters = flushWaiters;
	flushWaiters = [];
	for (const resolve of waiters) resolve();
}

/**
 * Resolves once every effect re-run that is pending *now* - and any re-run those cause in turn
 * (an effect writing a signal another effect reads) - has finished. Resolves immediately when
 * nothing is pending. Unlike counting microtask hops, this holds for cascades of any depth.
 */
export function whenFlushed(): Promise<void> {
	if (!flushScheduled && pending.size === 0) return Promise.resolve();
	return new Promise(resolve => flushWaiters.push(resolve));
}

function flush(): void {
	flushScheduled = false;
	try {
		// Double-buffer: jobs scheduled while running land in the fresh set and run next flush.
		const batch = pending;
		pending = new Set();
		// A throwing effect must not abort the loop: the rest are already out of `pending` and inert,
		// so skipping them would leave them dead for good. Run them all, then report what failed.
		let errors: unknown[] | undefined;
		for (const fx of batch) {
			try {
				countRun(fx);
				fx.run();
			} catch (err) {
				(errors ??= []).push(err);
			}
		}
		if (pending.size === 0) runs.clear();
		if (errors) {
			if (errors.length === 1) throw errors[0];
			throw new AggregateError(errors, `${errors.length} effects threw during one flush`);
		}
	}
	finally {
		// Also when an effect throws: waiters must not hang forever. Re-armed flushes keep them waiting.
		releaseWaitersIfIdle();
	}
}
