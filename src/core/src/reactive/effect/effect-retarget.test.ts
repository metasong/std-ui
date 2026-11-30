import { describe, expect, it, vi } from 'vitest';
import { state } from '../signal/index.js';
import { effect, Effect } from './effect.js';
import { whenFlushed } from './scheduler.js';

declare const process: {
	on(event: 'uncaughtException', listener: (error: Error) => void): void;
	off(event: 'uncaughtException', listener: (error: Error) => void): void;
};

describe('Effect.retarget()', () => {
	it('runs the new body now, and the old body never again', async () => {
		const a = state(0);
		const oldBody = vi.fn(() => { a.get(); });
		const newBody = vi.fn(() => { a.get(); });
		const fx = new Effect(oldBody, null, 'test');
		expect(oldBody).toHaveBeenCalledTimes(1);

		fx.retarget(newBody);
		expect(newBody).toHaveBeenCalledTimes(1);

		a.set(1);
		await whenFlushed();
		expect(oldBody).toHaveBeenCalledTimes(1);
		expect(newBody).toHaveBeenCalledTimes(2);
		fx.dispose();
	});

	it('replaces the dependencies: signals only the old body read stop triggering it', async () => {
		const onlyOld = state(0);
		const onlyNew = state(0);
		const fx = new Effect(() => { onlyOld.get(); }, null, 'test');
		const newBody = vi.fn(() => { onlyNew.get(); });
		fx.retarget(newBody);

		onlyOld.set(1);
		await whenFlushed();
		expect(newBody).toHaveBeenCalledTimes(1);

		onlyNew.set(1);
		await whenFlushed();
		expect(newBody).toHaveBeenCalledTimes(2);
		fx.dispose();
	});

	it('runs the previous run\'s cleanup before the new body', () => {
		const order: string[] = [];
		const fx = new Effect(onCleanup => { onCleanup(() => order.push('cleanup')); order.push('old'); }, null, 'test');
		fx.retarget(() => { order.push('new'); });
		expect(order).toEqual(['old', 'cleanup', 'new']);
		fx.dispose();
	});

	it('does not run the new body a second time for a change made just before it', async () => {
		const a = state(0);
		const fx = new Effect(() => { a.get(); }, null, 'test');
		const newBody = vi.fn(() => { a.get(); });
		a.set(1); // queues the old body's re-run
		fx.retarget(newBody);
		await whenFlushed();
		expect(newBody).toHaveBeenCalledTimes(1);
		fx.dispose();
	});

	it('does nothing once disposed', async () => {
		const a = state(0);
		const fx = new Effect(() => { a.get(); }, null, 'test');
		fx.dispose();
		const newBody = vi.fn();
		fx.retarget(newBody);
		a.set(1);
		await whenFlushed();
		expect(newBody).not.toHaveBeenCalled();
	});

	it('does not subscribe a caller that is itself an effect', async () => {
		const trigger = state(0);
		const inner = state(0);
		const fx = new Effect(() => { inner.get(); }, null, 'test');
		let outerRuns = 0;
		const stop = effect(() => {
			outerRuns++;
			trigger.get();
			fx.retarget(() => { inner.get(); });
		});
		expect(outerRuns).toBe(1);

		inner.set(1); // read only by the retargeted body, not by the outer effect
		await whenFlushed();
		expect(outerRuns).toBe(1);

		trigger.set(1);
		await whenFlushed();
		expect(outerRuns).toBe(2);
		stop();
		fx.dispose();
	});

	it('names the new body\'s signals in a cycle error', async () => {
		const a = state(0);
		const b = state(0);
		const fx = new Effect(() => {}, null, 'retargeted');
		fx.retarget(() => { b.set(a.get() + 1); });
		const stop = effect(() => { a.set(b.get() + 1); });

		const errors: unknown[] = [];
		const onError = (err: unknown) => { errors.push(err); };
		process.on('uncaughtException', onError);
		try {
			await whenFlushed();
			await new Promise(r => setTimeout(r, 0));
		} finally {
			process.off('uncaughtException', onError);
			stop();
			fx.dispose();
		}
		const message = errors
			.flatMap(e => (e instanceof AggregateError ? e.errors : [e]))
			.map(e => String((e as Error).message))
			.find(m => /re-ran more than/.test(m));
		expect(message).toContain('effect "retargeted"');
		expect(message).toMatch(/reads: state\(\d+\)/);
	});
});
