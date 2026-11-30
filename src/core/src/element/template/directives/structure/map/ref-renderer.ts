import { Signal } from 'signal-polyfill';
import { ChildRenderer } from '../../../parts/child-renderers/index.js';
import { Effect } from '../../../../../reactive/effect/effect.js';
import { untrack } from '../../../../../reactive/signal/tracking.js';
import { DEV } from '../../../../../dev/flag.js';
import { usageError } from '../../../../../util.js';
import { KeyedRows } from '../../_lib/keyed-rows/index.js';
import { ROWS, type RowSource } from './row-source.js';

export interface RefMapSpec {
	readonly source: RowSource<object>;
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

/**
 * `map` over a `RowSource`: each row object is a key, so a reorder moves DOM and keeps its state.
 *
 * A row's function runs once, when the row is new, not on every list change. A signal bound in its template
 * (`${item.name}`) updates by itself. If the function reads a signal directly (`item.name.get()`), the row gets its own
 * effect, so that read re-renders only that row. A row that reads nothing costs no effect.
 */
export class RefMapRenderer extends ChildRenderer<RefMapSpec> {
	#rows = new KeyedRows(this.anchor, this.host);
	#state = new Map<unknown, RowState>();
	#effect: Effect | undefined;

	update(spec: RefMapSpec): boolean {
		// A host re-render brings a fresh `row` closure that may capture other values, so every row is rebuilt
		// then. Runs caused by a structure change keep the rows they already have.
		let rebuild = true;
		const action = () => {
			// The only tracked read: structure. A copy, because the source may mutate the array it returns.
			const list = [...spec.source[ROWS]()];
			const all = rebuild;
			rebuild = false;
			untrack(() => this.#sync(spec, list, all));
		};
		if (this.#effect) this.#effect.retarget(action);
		else this.#effect = new Effect(action, null, 'structure directive (map)');
		return true;
	}

	#sync(spec: RefMapSpec, list: readonly object[], rebuild: boolean): void {
		if (DEV && new Set(list).size !== list.length) {
			throw usageError('std-ui map(): the same row object appears twice in the list; rows must be distinct.', 'map');
		}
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

		// Rows that were kept are not re-applied; their own effect (or nothing) keeps them current.
		this.#rows.update(entries, key => built.has(key));
		for (const b of built.values()) if (b.start) b.state.effect = b.start();
	}

	#build(spec: RefMapSpec, key: unknown): Built {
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

	override disconnect(): void {
		this.#stop();
		this.#rows.disconnect();
	}

	dispose(): void {
		this.#stop();
		this.#rows.dispose();
	}

	#stop(): void {
		this.#effect?.dispose();
		this.#effect = undefined;
		for (const state of this.#state.values()) state.effect?.dispose();
		this.#state.clear();
	}
}
