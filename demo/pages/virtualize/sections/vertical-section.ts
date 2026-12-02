// Fixed-height vertical list (~10k rows) + scrollTo, and a keyed store: rows keep their DOM when the list is reordered.
import { tag, t, UIElement } from '@std-ui/core';
import { store, virtualize, virtualizer } from '@std-ui/ext';
import { virtualizeListStyles } from '../../../shared/virtualize-list-styles.js';

@tag('demo-virtualize-vertical')
export class DemoVirtualizeVertical extends UIElement {
	static override styles = virtualizeListStyles;

	// `id` is the identity of a row and differs from its position, so after a reorder a keyed store moves each row's node
	// with its id; without `key`, `set()` / `update()` would keep the nodes at their positions and rewrite their values.
	readonly #rows = store(
		Array.from({ length: 10_000 }, (_, i) => ({ id: 5000 + i, label: `Item ${i}` })),
		{ key: (r: { id: number }) => r.id },
	);
	readonly #v = virtualizer(this.#rows, { itemSize: 36, extraRows: 4 });

	private readonly scrollHint = store('—');

	protected override template() {
		return () => {
			return t`
				<h2 id="vertical">Vertical list (fixed <code>itemSize</code>)</h2>
				<p class="desc">
					10,000 rows; only the viewport window exists in the DOM. Jump by index or scroll — render count stays small.
				</p>
				<p class="desc">
					The list is a keyed <code>store</code> (<code>key: r =&gt; r.id</code>). Tick a few of the first rows, then reverse the
					first 8: the ticks live only in the row's DOM, and they move with their item because the key keeps each row's node.
					Without <code>key</code> the ticks would stay where they are and only the labels would change.
				</p>
				<p class="demo-v-meta">Rendered nodes: about viewport ÷ itemSize (+ extraRows), not 10,000.</p>
				<div class="demo-actions">
					<button type="button" class="tonal" @click=${() => this.#v.scrollTo(0)}>Top</button>
					<button type="button" class="tonal" @click=${() => this.#v.scrollTo(4999)}>Middle</button>
					<button type="button" class="tonal" @click="${() => this.#v.scrollTo(9999, { align: 'end' })}">End</button>
					<button type="button" @click=${() => this.#jumpRandom()}>Random</button>
					<button type="button" @click=${() => this.#reverseFirst(8)}>Reverse first 8</button>
					<button type="button" @click=${() => this.#rows.shift()}>Remove first</button>
				</div>
				<p class="demo-v-meta">Last jump: ${this.scrollHint}</p>
				<div class="demo-v-scroller demo-v-scroller-y">
					<div>
						${virtualize(
							this.#v,
							(r) => t`
								<label
									class="demo-v-row ${r.id.peek() % 2 === 0 ? 'demo-v-row-even' : ''}"
									style="height: 36px; box-sizing: border-box"
								>
									<input type="checkbox" />
									<span>${r.label}</span>
									<small>id ${r.id}</small>
								</label>
							`,
						)}
					</div>
				</div>
			`;
		};
	}

	#reverseFirst(count: number): void {
		this.#rows.update((prev) => [...prev.slice(0, count).reverse(), ...prev.slice(count)]);
	}

	#jumpRandom(): void {
		const i = Math.floor(Math.random() * this.#rows.length.peek());
		this.#v.scrollTo(i, { align: 'center' });
		this.scrollHint.set(`#${i}`);
	}
}
