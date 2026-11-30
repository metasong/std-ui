import { ChildRenderer } from '../../../parts/child-renderers/index.js';
import { Effect } from '../../../../../reactive/effect/effect.js';
import { untrack } from '../../../../../reactive/signal/tracking.js';
import { RefRowSet } from './ref-row-set.js';
import { CHANGES, ROWS, type RowChangeReader, type RowSource } from './ref-row-source.js';

export interface RefMapSpec {
	readonly source: RowSource<object>;
	readonly row: (item: any) => unknown;
	readonly empty: (() => unknown) | undefined;
}

/**
 * `map` over a `RowSource`: each row object is a key, so a reorder moves DOM and keeps its state.
 *
 * A row's function runs once, when the row is new, not on every list change. A signal bound in its template
 * (`${item.name}`) updates by itself. If the function reads a signal directly (`item.name.get()`), the row gets its own
 * effect, so that read re-renders only that row. A row that reads nothing costs no effect.
 *
 * On a structure change it applies the edits the source reports (`CHANGES`) when it can, and diffs the whole list
 * otherwise (a derived source, a `set()`, a host re-render). See `RefRowSet`.
 */
export class RefMapRenderer extends ChildRenderer<RefMapSpec> {
	#set = new RefRowSet(this.anchor, this.host);
	#effect: Effect | undefined;
	#reader: RowChangeReader<object> | undefined;
	#readerSource: RowSource<object> | undefined;

	update(spec: RefMapSpec): boolean {
		// A host re-render brings a fresh `row` closure that may capture other values, so every row is rebuilt
		// then. Runs caused by a structure change keep the rows they already have.
		let rebuild = true;
		const action = () => {
			const all = rebuild;
			rebuild = false;
			if (this.#readerSource !== spec.source) {
				this.#releaseReader();
				this.#reader = spec.source[CHANGES]?.();
				this.#readerSource = spec.source;
			}
			// The only tracked read: structure. Either the reader's, which also says what changed, or the list itself.
			const ops = this.#reader ? this.#reader.read() : null;
			if (ops && !all) {
				untrack(() => this.#set.apply(spec, ops));
				return;
			}
			// A copy, because the source may mutate the array it returns.
			const list = [...spec.source[ROWS]()];
			untrack(() => this.#set.sync(spec, list, all));
		};
		if (this.#effect) this.#effect.retarget(action);
		else this.#effect = new Effect(action, null, 'structure directive (map)');
		return true;
	}

	override disconnect(): void {
		this.#stop();
		this.#set.disconnect();
	}

	dispose(): void {
		this.#stop();
		this.#set.dispose();
	}

	#releaseReader(): void {
		this.#reader?.release();
		this.#reader = undefined;
		this.#readerSource = undefined;
	}

	#stop(): void {
		this.#effect?.dispose();
		this.#effect = undefined;
		this.#releaseReader();
		this.#set.stop();
	}
}
