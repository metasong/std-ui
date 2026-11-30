import { ChildPart } from '../../../parts/child-part.js';
import { ChildRenderer } from '../../../parts/child-renderers/index.js';
import { Effect } from '../../../../../reactive/effect/effect.js';
import type { ReadableSignal } from '../../../../../reactive/signal/index.js';
import { untrack } from '../../../../../reactive/signal/tracking.js';
import { DEV } from '../../../../../dev/flag.js';
import { usageError } from '../../../../../util.js';

export interface IndexMapSpec {
	readonly source: ReadableSignal<readonly unknown[] | null | undefined>;
	readonly row: (item: unknown, index: number) => unknown;
	readonly empty: (() => unknown) | undefined;
}

/**
 * `map` over a plain array signal: the item at position `i` renders into slot `i`. The list is handed to an inner
 * `ChildPart`, whose `ListRenderer` already reuses slots by index.
 *
 * Rows run inside this renderer's own effect, so a signal read in a row re-renders the list, not the host template.
 */
export class IndexMapRenderer extends ChildRenderer<IndexMapSpec> {
	readonly #inner: ChildPart;
	#effect: Effect | undefined;

	constructor(anchor: Comment, host?: unknown) {
		super(anchor, host);
		const marker = document.createComment('');
		anchor.before(marker);
		this.#inner = new ChildPart(marker, host);
	}

	update(spec: IndexMapSpec): boolean {
		const action = () => this.#show(spec);
		// The host re-runs `template()` with a fresh `row` closure, so retarget instead of keeping the old body.
		if (this.#effect) this.#effect.retarget(action);
		else this.#effect = new Effect(action, null, 'structure directive (map)');
		return true;
	}

	#show(spec: IndexMapSpec): void {
		const list = spec.source.get() ?? [];
		if (DEV && !Array.isArray(list)) {
			throw usageError(`std-ui map(): the signal must hold an array, got ${typeof list}.`, 'map');
		}
		const out = list.length === 0 && spec.empty ? spec.empty() : list.map((item, i) => spec.row(item, i));
		// Untracked: instantiating the rows' templates must not make this effect depend on their parts.
		untrack(() => this.#inner.update([out]));
	}

	override disconnect(): void {
		this.#stop();
		this.#inner.disconnect();
	}

	dispose(): void {
		this.#stop();
		this.#inner.dispose();
	}

	#stop(): void {
		this.#effect?.dispose();
		this.#effect = undefined;
	}
}
