import { Signal } from 'signal-polyfill';
import { Effect } from '../../../../../reactive/effect/effect.js';
import { untrack } from '../../../../../reactive/signal/tracking.js';
import { DEV } from '../../../../../dev/flag.js';
import { usageError } from '../../../../../util.js';
import { KeyedRows, type KeyedEntries } from '../../_lib/keyed-rows/index.js';
import { RowOpType, type RowOp } from './ref-row-source.js';

export interface RefRowSetSpec {
	readonly row: (item: any) => unknown;
	readonly empty: (() => unknown) | undefined;
}

/** Key of the `empty` row, which cannot collide with a row object. */
const EMPTY = Symbol('map.empty');

/** A row that read signals directly keeps an effect that re-renders just that row. */
interface RowState {
	effect?: Effect;
}

interface Built {
	state: RowState;
	value: unknown;
	/** Present when the row read signals; creates its effect once the row's DOM exists. */
	start?: () => Effect;
}

const duplicateRow = () =>
	usageError('std-ui map(): the same row object appears twice in the list; rows must be distinct.', 'map');

/**
 * The rows `RefMapRenderer` has on screen: their DOM (`KeyedRows`), their per-row state, and their order. It changes
 * them in one of two ways, a full `sync` to a given list, or `apply` of the edits a source reported.
 */
export class RefRowSet {
	#rows: KeyedRows;
	#state = new Map<unknown, RowState>();
	/** The rows in order, as last rendered (not the empty row). Kept to turn an op's index into a row. */
	#list: object[] = [];

	constructor(anchor: Node, host?: unknown) {
		this.#rows = new KeyedRows(anchor, host);
	}

	/** Diffs the whole list. `rebuild` re-runs every row function, for a host re-render that brought a new one. */
	sync(spec: RefRowSetSpec, list: readonly object[], rebuild: boolean): void {
		if (DEV && new Set(list).size !== list.length) throw duplicateRow();
		const old = this.#state;
		const next = new Map<unknown, RowState>();
		const entries: { key: unknown; value: unknown }[] = [];
		const built = new Map<unknown, Built>();
		const keys: readonly unknown[] = list.length === 0 && spec.empty ? [EMPTY] : list;

		for (const key of keys) {
			let state = old.get(key);
			if (!state || rebuild) {
				state?.effect?.dispose();
				const b = this.#build(spec, key);
				built.set(key, b);
				state = b.state;
				entries.push({ key, value: b.value });
			} else entries.push({ key, value: undefined });
			next.set(key, state);
		}
		for (const [key, state] of old) if (!next.has(key)) state.effect?.dispose();
		this.#state = next;
		this.#list = list.slice();

		// Rows that were kept are not re-applied; their own effect (or nothing) keeps them current.
		this.#rows.update(entries, key => built.has(key));
		this.#start(built.values());
	}

	/** Applies edits the source reported, touching only the rows they name. */
	apply(spec: RefRowSetSpec, ops: readonly RowOp<object>[]): void {
		if (ops.length === 0) return;
		const list = this.#list;
		if (this.#state.has(EMPTY)) this.#drop(EMPTY);

		for (const op of ops) {
			if (op.type === RowOpType.Insert) {
				const before = op.index < list.length ? list[op.index] : null;
				const built = op.items.map(key => {
					if (DEV && this.#state.has(key)) throw duplicateRow();
					const b = this.#build(spec, key);
					this.#state.set(key, b.state);
					return { key, b };
				});
				list.splice(op.index, 0, ...op.items);
				this.#rows.insert(built.map(({ key, b }): KeyedEntries[number] => ({ key, value: b.value })), before);
				this.#start(built.map(({ b }) => b));
			} else if (op.type === RowOpType.Remove) {
				list.splice(op.index, op.items.length);
				for (const key of op.items) this.#drop(key);
			} else if (op.type === RowOpType.Move) {
				const moved = list.splice(op.from, op.count ?? 1);
				const before = op.to < list.length ? list[op.to] : null;
				list.splice(op.to, 0, ...moved);
				this.#rows.move(moved, before);
			} else if (op.type === RowOpType.Replace) {
				op.items.forEach((key, k) => {
					if (DEV && this.#state.has(key)) throw duplicateRow();
					const old = op.replaced[k];
					this.#state.get(old)?.effect?.dispose();
					this.#state.delete(old);
					// Re-render into the same row so the template patches its DOM instead of rebuilding it.
					this.#rows.rekey(old, key);
					list[op.index + k] = key;
					const b = this.#build(spec, key);
					this.#state.set(key, b.state);
					this.#rows.set(key, b.value);
					this.#start([b]);
				});
			}
		}

		if (list.length === 0 && spec.empty) {
			const b = this.#build(spec, EMPTY);
			this.#state.set(EMPTY, b.state);
			this.#rows.insert([{ key: EMPTY, value: b.value }]);
		}
	}

	/** Stops every row's effect and forgets the rows' state; the DOM stays. */
	stop(): void {
		for (const state of this.#state.values()) state.effect?.dispose();
		this.#state.clear();
		this.#list = [];
	}

	disconnect(): void {
		this.#rows.disconnect();
	}

	dispose(): void {
		this.#rows.dispose();
	}

	#drop(key: unknown): void {
		this.#state.get(key)?.effect?.dispose();
		this.#state.delete(key);
		this.#rows.remove(key);
	}

	#start(built: Iterable<Built>): void {
		for (const b of built) if (b.start) b.state.effect = b.start();
	}

	#build(spec: RefRowSetSpec, key: unknown): Built {
		const state: RowState = {};
		if (key === EMPTY) return { state, value: spec.empty!() };
		const row = new Signal.Computed(() => spec.row(key));
		const value = row.get();
		// Sources are only known after the first run. None: the row is static, so drop the computed.
		if (Signal.subtle.introspectSources(row).length === 0) return { state, value };
		let first = true;
		return {
			state,
			value,
			start: () =>
				new Effect(() => {
					const next = row.get();
					// The first run only subscribes: the row was already rendered with this very value.
					if (first) first = false;
					else untrack(() => this.#rows.set(key, next));
				}, null, 'structure directive (map row)'),
		};
	}
}
