import { Signal } from 'signal-polyfill';
import { ChildPart } from '../../../parts/child-part.js';
import { ChildRenderer } from '../../../parts/child-renderers/index.js';
import { Effect } from '../../../../../reactive/effect/effect.js';
import { readSignal, type SignalLike } from '../../../../../reactive/signal/index.js';
import { untrack } from '../../../../../reactive/signal/tracking.js';
import { DEV } from '../../../../../dev/flag.js';
import { usageError } from '../../../../../util.js';
import { CHANGES, RowOpType, type RowChangeReader, type RowOp } from './ref-row-source.js';

export interface IndexMapSpec {
	readonly source: SignalLike<readonly unknown[] | null | undefined>;
	readonly row: (item: unknown, index: number) => unknown;
	readonly empty: (() => unknown) | undefined;
}

/** One position of the list: its place in the DOM, and the row computed for the item it shows. */
interface Slot {
	readonly part: ChildPart;
	/** The row of the item it shows, in a computed of its own. Only for a row that read a signal, and only with a reader. */
	cell: Signal.Computed<unknown> | undefined;
	/** The row for the current item has run (it is `cell`, or static), so an edit that leaves the item in place keeps it. */
	built: boolean;
	/** What `part` last rendered. */
	shown: unknown;
	/** Not rendered yet. */
	fresh: boolean;
}

const STRUCTURE = Object.freeze({ structure: true });

/**
 * `map` over a signal of an array: the item at position `i` renders into slot `i`.
 *
 * Rows run inside this renderer's own effect, so a signal read in a row re-renders the list, not the host template.
 *
 * A source that reports its edits (`[CHANGES]`, without `[ROWS]`: a store raw list) lets it skip rows an edit leaves in
 * place: `row` runs only for the slots whose item changed, and only those slots are patched. A row that reads a signal
 * keeps a computed of its own, so that signal re-renders that row alone; a row that reads none keeps nothing. An edit
 * that rebuilds most rows (a reset, an insert near the front) runs them directly, without computeds, which cost more
 * than they save there; the next smaller edit gives them theirs. Any other source runs every row on every change,
 * since nothing says what changed.
 */
export class IndexMapRenderer extends ChildRenderer<IndexMapSpec> {
	readonly #slots: Slot[] = [];
	#empty: ChildPart | undefined;
	#effect: Effect | undefined;
	#reader: RowChangeReader<unknown> | undefined;
	#readerSource: object | undefined;

	update(spec: IndexMapSpec): boolean {
		// The host re-runs `template()` with a fresh `row` closure that may capture other values, so every row is rebuilt
		// then. A run caused by the list or by a row's own signal keeps the rows it has.
		let rebuild = true;
		const action = () => {
			const all = rebuild;
			rebuild = false;
			if (this.#readerSource !== spec.source) {
				this.#releaseReader();
				this.#reader = (spec.source as { [CHANGES]?: () => RowChangeReader<unknown> })[CHANGES]?.();
				this.#readerSource = spec.source;
			}
			// Always read, even when rebuilding: it is what drops the edits this run covers.
			const ops = this.#reader ? this.#reader.read() : null;
			// Structure, so a list that edits its items in place (a store raw list) re-renders; a plain signal just `get()`s.
			const list = readSignal(spec.source, STRUCTURE) ?? [];
			if (DEV && !Array.isArray(list)) {
				throw usageError(`std-ui map(): the signal must hold an array, got ${typeof list}.`, 'map');
			}
			this.#show(spec, list, all ? null : ops);
		};
		if (this.#effect) this.#effect.retarget(action);
		else this.#effect = new Effect(action, null, 'structure directive (map)');
		return true;
	}

	#show(spec: IndexMapSpec, list: readonly unknown[], ops: readonly RowOp<unknown>[] | null): void {
		const slots = this.#slots;
		const count = list.length;
		const before = slots.length;
		const dirty = dirtySlots(before, count, ops);
		if (count === 0 && spec.empty) {
			while (slots.length) slots.pop()!.part.dispose();
			// Not untracked: what `empty` reads re-renders the list.
			const out = spec.empty();
			untrack(() => (this.#empty ??= this.#newPart()).update([out]));
			return;
		}
		if (this.#empty) untrack(() => this.#empty!.update([null]));
		while (slots.length > count) slots.pop()!.part.dispose();
		// An edit that rebuilds most rows (a reset, a shift) costs more to follow than it saves: finding out which rows
		// read a signal means a computed per row. Those rows run here instead, and get their computed on the next edit.
		// The first render is followed, since the edits after it are what the computeds are for.
		let rebuilt = dirty ? Math.max(count - dirty.length, 0) : count;
		if (dirty) for (const d of dirty) if (d) rebuilt++;
		const follow = !!this.#reader && (before === 0 || rebuilt * 2 <= count);
		for (let i = 0; i < count; i++) {
			let slot = slots[i];
			if (!slot) {
				slot = slots[i] = { part: this.#newPart(), cell: undefined, built: false, shown: undefined, fresh: true };
			} else if (dirty && !dirty[i] && slot.built) {
				// A static row has nothing to follow; one with a cell is followed by reading it here.
				if (slot.cell) this.#patch(slot, slot.cell.get());
				continue;
			}
			const item = list[i];
			if (follow) {
				const cell = new Signal.Computed(() => spec.row(item, i));
				// Untracked: which signals the row reads is only known once it ran. None: the row is static, so drop the
				// computed instead of linking it to this effect, which is what makes a rebuilt list slow.
				const value = untrack(() => cell.get());
				slot.cell = Signal.subtle.introspectSources(cell).length ? cell : undefined;
				slot.built = true;
				this.#patch(slot, slot.cell ? slot.cell.get() : value);
			} else {
				slot.cell = undefined;
				slot.built = false;
				// Run here: a signal it reads re-renders the whole list, until a smaller edit gives the row a computed.
				this.#patch(slot, spec.row(item, i));
			}
		}
	}

	/** Patches the slot if its row changed. The `get()` that produced `value` is what makes this effect follow the row. */
	#patch(slot: Slot, value: unknown): void {
		if (!slot.fresh && value === slot.shown) return;
		slot.fresh = false;
		slot.shown = value;
		// Untracked: instantiating the row's template must not make this effect depend on its parts.
		untrack(() => slot.part.update([value]));
	}

	/** A part at the end of the list, so slots stay in order (a slot is never inserted in the middle). */
	#newPart(): ChildPart {
		const anchor = document.createComment('std-ui-part');
		this.anchor.before(anchor);
		return new ChildPart(anchor, this.host);
	}

	override disconnect(): void {
		this.#stop();
		for (const slot of this.#slots) slot.part.disconnect();
		this.#empty?.disconnect();
	}

	dispose(): void {
		this.#stop();
		for (const slot of this.#slots) slot.part.dispose();
		this.#slots.length = 0;
		this.#empty?.dispose();
		this.#empty = undefined;
	}

	#stop(): void {
		this.#effect?.dispose();
		this.#effect = undefined;
		this.#releaseReader();
	}

	#releaseReader(): void {
		this.#reader?.release();
		this.#reader = undefined;
		this.#readerSource = undefined;
	}
}

/**
 * Which of the `before` current slots show a different item after `ops`, or `null` when every slot must be rebuilt
 * (no ops, a `Reset`, or ops that do not lead to a list of `after` items). Slot `i` keeps its row only if the item that
 * ends at position `i` is the one that started there, so the ops are replayed on the positions: an insert and a remove at
 * the same index cancel out, and a replaced item dirties one slot, not the rest of the list.
 */
function dirtySlots(before: number, after: number, ops: readonly RowOp<unknown>[] | null): boolean[] | null {
	if (!ops) return null;
	const at = Array.from({ length: before }, (_, i) => i); // at[i]: the slot the item now at position i started in
	for (const op of ops) {
		if (op.type === RowOpType.Insert) at.splice(op.index, 0, ...new Array<number>(op.items.length).fill(-1));
		else if (op.type === RowOpType.Remove) at.splice(op.index, op.items.length);
		else if (op.type === RowOpType.Move) at.splice(op.to, 0, ...at.splice(op.from, op.count ?? 1));
		else if (op.type === RowOpType.Replace) at.fill(-1, op.index, op.index + op.items.length);
		else return null;
	}
	return at.length === after ? at.map((start, i) => start !== i) : null;
}
