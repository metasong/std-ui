import { describe, expect, it } from 'vitest';
import { RowOpType, type RowOp } from '@std-ui/core';
import { diffByKey } from './key-diff.js';

interface Row { id: number; v?: string }

const key = (r: Row) => r.id;
const row = (id: number, v = ''): Row => ({ id, v });

/** Replays ops the way `map` does, on positions. */
function replay(prev: readonly Row[], ops: readonly RowOp<Row>[]): Row[] {
	const list = prev.slice();
	for (const op of ops) {
		if (op.type === RowOpType.Insert) list.splice(op.index, 0, ...op.items);
		else if (op.type === RowOpType.Remove) list.splice(op.index, op.items.length);
		else if (op.type === RowOpType.Move) list.splice(op.to, 0, ...list.splice(op.from, op.count ?? 1));
		else if (op.type === RowOpType.Replace) list.splice(op.index, op.items.length, ...op.items);
	}
	return list;
}

describe('diffByKey', () => {
	it('is empty for the same objects', () => {
		const a = [row(1), row(2)];
		expect(diffByKey(a, a.slice(), key)).toEqual([]);
	});

	it('removes, inserts, moves and replaces by key', () => {
		const [a, b, c] = [row(1), row(2), row(3)];
		const next = [row(3, 'new'), row(4), a];
		const ops = diffByKey([a, b, c], next, key)!;
		expect(ops.map((o) => o.type)).toEqual([
			RowOpType.Remove,
			RowOpType.Move,
			RowOpType.Replace,
			RowOpType.Insert,
		]);
		expect(replay([a, b, c], ops)).toEqual(next);
		expect(replay([a, b, c], ops).every((r, i) => r === next[i])).toBe(true);
	});

	it('matches a random refetch, ops replayed on positions', () => {
		let seed = 7;
		const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
		for (let round = 0; round < 100; round++) {
			const prev = Array.from({ length: 12 }, (_, i) => row(i));
			const ids = [...Array(16).keys()].filter(() => rand() < 0.6).sort(() => rand() - 0.5);
			const next = ids.map((id) => (rand() < 0.5 ? prev.find((p) => p.id === id) ?? row(id) : row(id, 'x')));
			const ops = diffByKey(prev, next, key);
			if (!ops) continue;
			const got = replay(prev, ops);
			expect(got.length).toBe(next.length);
			got.forEach((r, i) => expect(r).toBe(next[i]));
		}
	});

	it('returns null past the op budget', () => {
		const prev = Array.from({ length: 200 }, (_, i) => row(i));
		expect(diffByKey(prev, prev.map((r) => row(r.id)), key)).toBeNull();
	});
});
