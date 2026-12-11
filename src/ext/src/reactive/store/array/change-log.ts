import { RowOpType, type RowChangeReader, type RowOp } from '@std-ui/core';

const MIN_LIMIT = 32;

interface Cursor {
	pos: number;
}

/**
 * The structural edits of one `stateArray`, kept for the readers (`map` directives) that follow it. Positions are
 * absolute, so a reader's cursor stays valid while older ops are trimmed away.
 */
export class ChangeLog<N> {
	#ops: RowOp<N>[] = [];
	/** Absolute position of `#ops[0]`. */
	#base = 0;
	#readers = new Set<Cursor>();
	readonly #size: () => number;

	constructor(size: () => number) {
		this.#size = size;
	}

	/** True while a reader follows the log; lets a caller skip building ops nobody will read. */
	get active(): boolean {
		return this.#readers.size > 0;
	}

	get #end(): number {
		return this.#base + this.#ops.length;
	}

	/** Costs nothing while nobody reads: an array no `map` follows never logs. */
	record(op: RowOp<N>): void {
		if (this.#readers.size === 0) return;
		this.#ops.push(op);
		// Replaying more ops than the list holds costs more than one diff, so drop them and let the readers resync.
		if (this.#ops.length > Math.max(MIN_LIMIT, this.#size())) {
			this.#base += this.#ops.length;
			this.#ops = [];
		}
	}

	/** `track` is the tracked read that makes the caller's effect re-run on an edit. */
	reader(track: () => void): RowChangeReader<N> {
		const cursor: Cursor = { pos: this.#end };
		this.#readers.add(cursor);
		return {
			read: () => {
				track();
				const from = cursor.pos - this.#base;
				cursor.pos = this.#end;
				const ops = from < 0 ? null : this.#ops.slice(from);
				this.#trim();
				return ops && !ops.some((op) => op.type === RowOpType.Reset) ? ops : null;
			},
			release: () => {
				this.#readers.delete(cursor);
				this.#trim();
			},
		};
	}

	/** Drops the ops every reader has passed. With no readers that is all of them, so a log nobody reads holds nothing. */
	#trim(): void {
		let min = this.#end;
		for (const c of this.#readers) if (c.pos < min) min = c.pos;
		if (min > this.#base) {
			this.#ops.splice(0, min - this.#base);
			this.#base = min;
		}
	}
}
