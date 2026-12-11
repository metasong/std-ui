import { RowOpType, type RowOp } from '@std-ui/core';

/** Past this many ops one full diff in `map` is cheaper than replaying them (and the search below is O(n) per op). */
const BUDGET = 64;

/**
 * The edits that turn `prev` into `next`, matching items by key: a key that left is removed, a new one inserted, one
 * that moved is moved, and one whose item is a different object is replaced in place. Keys are unique in both lists.
 * Returns `null` when that takes more than `BUDGET` ops, so the caller resets instead.
 */
export function diffByKey<T>(prev: readonly T[], next: readonly T[], keyOf: (item: T) => unknown): RowOp<T>[] | null {
	const ops: RowOp<T>[] = [];
	const wanted = new Set(next.map(keyOf));
	const cur = prev.slice();
	// Backwards, so the index of an earlier removal is still valid.
	for (let i = cur.length - 1; i >= 0; i--) {
		if (wanted.has(keyOf(cur[i]))) continue;
		ops.push({ type: RowOpType.Remove, index: i, items: [cur[i]] });
		cur.splice(i, 1);
		if (ops.length > BUDGET) return null;
	}
	// Positions below `i` already hold their final item, so a key not found from `i` on is new.
	for (let i = 0; i < next.length; i++) {
		const want = next[i];
		if (cur[i] === want) continue;
		const key = keyOf(want);
		let at = -1;
		for (let j = i; j < cur.length; j++) {
			if (keyOf(cur[j]) === key) {
				at = j;
				break;
			}
		}
		if (at < 0) {
			ops.push({ type: RowOpType.Insert, index: i, items: [want] });
			cur.splice(i, 0, want);
		} else {
			if (at !== i) {
				ops.push({ type: RowOpType.Move, from: at, to: i, count: 1 });
				cur.splice(i, 0, ...cur.splice(at, 1));
			}
			if (cur[i] !== want) {
				ops.push({ type: RowOpType.Replace, index: i, items: [want], replaced: [cur[i]] });
				cur[i] = want;
			}
		}
		if (ops.length > BUDGET) return null;
	}
	return ops;
}
