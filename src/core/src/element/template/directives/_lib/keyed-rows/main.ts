import { ChildPart } from '../../../parts/child-part.js';

export type KeyedEntries = ReadonlyArray<{ readonly key: unknown; readonly value: unknown }>;

/** One row: its DOM lives between `start` and `part.endNode` (inclusive). */
interface KeyedRow {
	start: Comment;
	part: ChildPart;
}

function removeRow(row: KeyedRow): void {
	row.part.dispose();
	row.start.remove();
}

function moveRange(row: KeyedRow, ref: Node): void {
	const parent = ref.parentNode!;
	const range: Node[] = [];
	for (let n: Node | null = row.start; n; n = n.nextSibling) {
		range.push(n);
		if (n === row.part.endNode) break;
	}
	for (const n of range) parent.insertBefore(n, ref);
}

/**
 * Keyed DOM reconciliation used by `map`. Rows are inserted before
 * `anchor` (any node with a parent), each wrapped in a comment-delimited range with its own
 * `ChildPart`.
 */
export class KeyedRows {
	#rows = new Map<unknown, KeyedRow>();
	constructor(readonly anchor: Node, readonly host?: unknown) {}

	has(key: unknown): boolean {
		return this.#rows.has(key);
	}

	/** Re-renders the row for `key` in place; a no-op if there is none. For a row that updates itself between `update()` calls. */
	set(key: unknown, value: unknown): void {
		this.#rows.get(key)?.part.update([value]);
	}

	/** Hands the row for `from` to `to`, keeping its DOM; a no-op if there is none. `to` must be new. */
	rekey(from: unknown, to: unknown): void {
		const row = this.#rows.get(from);
		if (!row) return;
		this.#rows.delete(from);
		this.#rows.set(to, row);
	}

	/** Elements rendered for `key` (between its delimiter comments), in document order. */
	elements(key: unknown): Element[] {
		const row = this.#rows.get(key);
		const out: Element[] = [];
		if (!row) return out;
		for (let n: Node | null = row.start; n; n = n.nextSibling) {
			if (n.nodeType === 1) out.push(n as Element);
			if (n === row.part.endNode) break;
		}
		return out;
	}

	/**
	 * Reconcile to `entries` (in order). If `shouldUpdate` is given, rows for which it returns false
	 * are placed but their value is not re-applied (used by `map` for rows that are kept).
	 */
	update(entries: KeyedEntries, shouldUpdate?: (key: unknown) => boolean): void {
		const old = this.#rows;
		const next = new Map<unknown, KeyedRow>();

		const newKeys = new Set(entries.map((e) => e.key));
		for (const [key, row] of old) if (!newKeys.has(key)) removeRow(row);

		// Walk backwards so each row only needs to be placed before the one after it.
		let ref: Node = this.anchor;
		for (let i = entries.length - 1; i >= 0; i--) {
			const { key, value } = entries[i];
			let row = old.get(key);
			let apply = true;
			if (!row) {
				row = this.#create(ref);
			} else {
				if (row.part.endNode.nextSibling !== ref) moveRange(row, ref);
				if (shouldUpdate && !shouldUpdate(key)) apply = false;
			}
			if (apply) row.part.update([value]);
			next.set(key, row);
			ref = row.start;
		}
		this.#rows = next;
	}

	/** Inserts new rows, in order, before the row for `before` (`null`: at the end). `entries` keys must be new. */
	insert(entries: KeyedEntries, before: unknown = null): void {
		const ref = this.#startOf(before);
		for (const { key, value } of entries) {
			const row = this.#create(ref);
			this.#rows.set(key, row);
			row.part.update([value]);
		}
	}

	/** Removes the row for `key`; a no-op if there is none. */
	remove(key: unknown): void {
		const row = this.#rows.get(key);
		if (!row) return;
		removeRow(row);
		this.#rows.delete(key);
	}

	/** Moves the rows for `keys`, in that order, before the row for `before` (`null`: to the end). */
	move(keys: readonly unknown[], before: unknown = null): void {
		const ref = this.#startOf(before);
		for (const key of keys) {
			const row = this.#rows.get(key);
			if (row) moveRange(row, ref);
		}
	}

	#startOf(key: unknown): Node {
		return key === null ? this.anchor : (this.#rows.get(key)?.start ?? this.anchor);
	}

	#create(ref: Node): KeyedRow {
		const start = document.createComment('std-ui-part');
		const end = document.createComment('std-ui-part');
		ref.parentNode!.insertBefore(start, ref);
		ref.parentNode!.insertBefore(end, ref);
		return { start, part: new ChildPart(end, this.host) };
	}

	disconnect(): void {
		for (const row of this.#rows.values()) row.part.disconnect();
	}

	dispose(): void {
		for (const row of this.#rows.values()) removeRow(row);
		this.#rows.clear();
	}
}
