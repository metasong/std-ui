import { describe, expect, it } from 'vitest';
import { DEPTH_ALL, state } from '../../../reactive/index.js';
import { argsSchema, hasSignalArgs } from './signal-args.js';

const read = (signal: { get(): unknown }) => signal.get();

describe('hasSignalArgs', () => {
	it('finds a signal as an argument, or one level inside a plain record or array', () => {
		const s = state(1);
		expect(hasSignalArgs([s])).toBe(true);
		expect(hasSignalArgs([{ a: s }])).toBe(true);
		expect(hasSignalArgs(['x', [s]])).toBe(true);
	});

	it('ignores plain values, deeper nesting and class instances', () => {
		const s = state(1);
		expect(hasSignalArgs([1, 'x', null, undefined, { a: 1 }, [1, 2]])).toBe(false);
		expect(hasSignalArgs([{ a: { b: s } }])).toBe(false);
		class Box { constructor(readonly inner = s) {} }
		expect(hasSignalArgs([new Box()])).toBe(false);
	});
});

describe('argsSchema', () => {
	it('lists the signals in argument order', () => {
		const a = state(1);
		const b = state(2);
		expect(argsSchema(DEPTH_ALL).signals([{ x: a }, 'plain', b])).toEqual([a, b]);
	});

	it('replaces signals by their values and copies only the containers that held one', () => {
		const a = state('A');
		const b = state(true);
		const untouched = { k: 1 };
		const [whole, record, list, other] = argsSchema(DEPTH_ALL).resolve([a, { b, c: 2 }, ['x', a], untouched], read) as [string, object, string[], object];
		expect(whole).toBe('A');
		expect(record).toEqual({ b: true, c: 2 });
		expect(list).toEqual(['x', 'A']);
		expect(other).toBe(untouched);
	});

	it('does not mutate the arguments it was given', () => {
		const a = state(1);
		const record = { a };
		argsSchema(DEPTH_ALL).resolve([record], read);
		expect(record.a).toBe(a);
	});
});
