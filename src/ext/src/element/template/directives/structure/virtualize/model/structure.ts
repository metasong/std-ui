import { RowOpType, type RowOp } from '@std-ui/core';
import { rowCount, type RowModel } from './layout.js';

type IsHeader = (item: any, index: number) => boolean | number;

/** 	rue is level 1; a number is its level (1 is outermost); anything else is not a header. */
const levelOf = (r: boolean | number): number => (r === true ? 1 : typeof r === 'number' && r >= 1 ? Math.floor(r) : 0);

/**
 * What the virtualizer knows about the list's shape: the items, the size measured for each row object, and the
 * section-header indices. No DOM, so edits can be replayed and tested on their own.
 */
export class ListStructure {
	items: readonly unknown[] = [];
	/** Item indices of the section headers, ascending, and the level of each (levels[k] for headers[k]). */
	headers: number[] = [];
	levels: number[] = [];
	/** #parents[k]: position in headers of the closest earlier header of a lower level, or -1. Built on demand. */
	#parents: number[] | undefined;
	/** Length when last synced: a row source hands out its live array, so items.length may already be ahead of the edits. */
	#size = 0;
	/** Size of each item measured so far, by row object, so a size follows its row when the list is edited. */
	sizes = new Map<unknown, number>();
	readonly #isHeader: IsHeader | undefined;

	constructor(isHeader?: IsHeader) {
		this.#isHeader = isHeader;
	}

	/** A list with no edit history: everything derived from the items is rescanned. */
	reset(items: readonly unknown[]): void {
		this.items = items;
		this.#size = items.length;
		const isHeader = this.#isHeader;
		if (!isHeader) return;
		const headers: number[] = [];
		const levels: number[] = [];
		for (let i = 0; i < items.length; i++) {
			const level = levelOf(isHeader(items[i], i));
			if (level) {
				headers.push(i);
				levels.push(level);
			}
		}
		this.#setHeaders(headers, levels);
	}

	/**
	 * Replays the source's edits instead of rescanning. `model`, when given, is spliced to match (one item per row).
	 * Returns where a row of the old list went (-1 if it was removed), or undefined, with nothing touched, when the
	 * edits cannot be replayed: a move, or ops that do not lead from the old list to `items`.
	 * Headers are shifted, not re-asked, so `isHeader` must depend on the item, not on its index.
	 */
	apply(ops: readonly RowOp<unknown>[], items: readonly unknown[], model?: RowModel): ((row: number) => number) | undefined {
		let count = this.#size;
		if (model && model.rows !== count) return undefined;
		for (const op of ops) {
			if (op.type === RowOpType.Insert) count += op.items.length;
			else if (op.type === RowOpType.Remove) count -= op.items.length;
			else if (op.type !== RowOpType.Replace) return undefined;
		}
		if (count !== items.length) return undefined;

		const edits: RowOp<unknown>[] = [];
		for (const op of ops) {
			if (op.type === RowOpType.Insert) {
				model?.insertRows(op.index, op.items.length);
				if (this.#isHeader) this.#insertHeaders(op.index, op.items);
			} else if (op.type === RowOpType.Remove) {
				model?.removeRows(op.index, op.items.length);
				for (const item of op.items) this.sizes.delete(item);
				if (this.#isHeader) this.#removeHeaders(op.index, op.items.length);
			} else if (op.type === RowOpType.Replace) {
				// Same slot, so the measured size carries over until the new item is measured.
				op.items.forEach((item, k) => {
					const size = this.sizes.get(op.replaced[k]);
					this.sizes.delete(op.replaced[k]);
					if (size !== undefined) this.sizes.set(item, size);
				});
				if (this.#isHeader) {
					this.#removeHeaders(op.index, op.items.length);
					this.#insertHeaders(op.index, op.items);
				}
			}
			edits.push(op);
		}
		this.items = items;
		this.#size = items.length;
		return (row) => {
			for (const op of edits) {
				if (op.type === RowOpType.Insert) {
					if (row >= op.index) row += op.items.length;
				} else if (op.type === RowOpType.Remove) {
					const end = op.index + op.items.length;
					if (row >= end) row -= op.items.length;
					else if (row >= op.index) return -1;
				}
			}
			return row;
		};
	}

	/** After an edit that could not be replayed: rebuild the model's sizes from the sizes kept per row object. */
	restoreSizes(model: RowModel, lanes: number, estimate: number, gap: number): void {
		if (this.sizes.size === 0) return;
		const items = this.items;
		const kept = new Map<unknown, number>();
		model.clear();
		model.configure(estimate, gap, rowCount(items.length, lanes));
		for (let row = 0; row * lanes < items.length; row++) {
			let size = 0;
			for (let i = row * lanes; i < Math.min(items.length, (row + 1) * lanes); i++) {
				const s = this.sizes.get(items[i]);
				if (s !== undefined) {
					kept.set(items[i], s);
					size = Math.max(size, s);
				}
			}
			if (size > 0) model.setHeight(row, size);
		}
		this.sizes = kept;
	}

	/**
	 * The headers in force at item `index`, outermost first: the closest header before it, then the closest earlier one
	 * of a lower level, and so on. Empty before the first header.
	 */
	stackAt(index: number): number[] {
		const { headers } = this;
		let lo = 0;
		let hi = headers.length - 1;
		let found = -1;
		while (lo <= hi) {
			const mid = (lo + hi) >> 1;
			if (headers[mid] <= index) {
				found = mid;
				lo = mid + 1;
			} else hi = mid - 1;
		}
		if (found < 0) return [];
		const parents = (this.#parents ??= this.#buildParents());
		const stack: number[] = [];
		for (let k = found; k >= 0; k = parents[k]) stack.push(headers[k]);
		return stack.reverse();
	}

	#buildParents(): number[] {
		const { levels } = this;
		const parents: number[] = [];
		const open: number[] = []; // positions of the headers still open, by rising level
		for (let k = 0; k < levels.length; k++) {
			while (open.length && levels[open[open.length - 1]] >= levels[k]) open.pop();
			parents.push(open.length ? open[open.length - 1] : -1);
			open.push(k);
		}
		return parents;
	}

	#setHeaders(headers: number[], levels: number[]): void {
		this.headers = headers;
		this.levels = levels;
		this.#parents = undefined;
	}

	#insertHeaders(index: number, added: readonly unknown[]): void {
		const isHeader = this.#isHeader!;
		const { headers: old, levels: oldLevels } = this;
		const headers: number[] = [];
		const levels: number[] = [];
		let k = 0;
		while (k < old.length && old[k] < index) {
			headers.push(old[k]);
			levels.push(oldLevels[k++]);
		}
		for (let j = 0; j < added.length; j++) {
			const level = levelOf(isHeader(added[j], index + j));
			if (level) {
				headers.push(index + j);
				levels.push(level);
			}
		}
		for (; k < old.length; k++) {
			headers.push(old[k] + added.length);
			levels.push(oldLevels[k]);
		}
		this.#setHeaders(headers, levels);
	}

	#removeHeaders(index: number, n: number): void {
		const headers: number[] = [];
		const levels: number[] = [];
		for (let k = 0; k < this.headers.length; k++) {
			const h = this.headers[k];
			if (h < index) headers.push(h);
			else if (h >= index + n) headers.push(h - n);
			else continue;
			levels.push(this.levels[k]);
		}
		this.#setHeaders(headers, levels);
	}
}