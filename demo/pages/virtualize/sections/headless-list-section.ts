// Headless virtualizer + map: variable-height rows, your own spacers, rows that update on their own.
import { computed, map, ref, t, tag, UIElement } from '@std-ui/core';
import { measure, store, virtualizer } from '@std-ui/ext';
import { virtualizeListStyles } from '../../../shared/virtualize-list-styles.js';

const heightOf = (id: number) => 32 + (id % 4) * 16;

@tag('demo-virtualize-headless-list')
export class DemoVirtualizeHeadlessList extends UIElement {
	static override styles = virtualizeListStyles;

	// A keyed store array: each row is an object with its own signals, and `map` keeps a row's DOM while it stays in range.
	readonly #rows = store(
		Array.from({ length: 10_000 }, (_, id) => ({ id, text: `row ${id}` })),
		{ key: (r: { id: number }) => r.id },
	);
	// No dispose: `ref(v.list)` detaches on teardown and the count effect only watches this element's own store.
	readonly #v = virtualizer(this.#rows, { extraRows: 4 });
	readonly #rendered = computed(() => {
		const { start, end } = this.#v.range.get();
		return end - start;
	});

	protected override template() {
		return () => {
			const v = this.#v;
			return t`
				<h2 id="headless-list">Headless virtualizer + <code>map</code> (variable height)</h2>
				<p class="desc">
					10,000 rows of 32 to 80px. <code>virtualizer</code> only computes the range and the padding; the spacers
					and rows below are ordinary template. Each row carries <code>measure</code>, which reports its height.
				</p>
				<p class="demo-v-meta">Rendered rows: ${this.#rendered}</p>
				<div class="demo-actions">
					<button type="button" class="tonal" @click=${() => v.scrollTo(0)}>Top</button>
					<button type="button" class="tonal" @click=${() => v.scrollTo(5000, { align: 'center' })}>Row 5000</button>
					<button type="button" class="tonal" @click=${() => v.scrollTo(9999, { align: 'end' })}>End</button>
					<button type="button" @click=${() => this.#rows[5000]?.text.set(`edited ${Date.now() % 1000}`)}>Edit row 5000</button>
				</div>
				<div class="demo-v-scroller demo-v-scroller-y">
					<div ${ref(v.list)}>
						<div aria-hidden="true" style=${computed(() => `height: ${v.padTop.get()}px`)}></div>
						${map(
							v.slice,
							(r) => t`
								<div
									class="demo-v-row ${r.id.peek() % 2 === 0 ? 'demo-v-row-even' : ''}"
									style="height: ${heightOf(r.id.peek())}px; box-sizing: border-box"
									${measure(v, () => v.indexOf(r))}
								>
									<span>#${r.id}</span><span>${r.text}</span>
								</div>
							`,
						)}
						<div aria-hidden="true" style=${computed(() => `height: ${v.padBottom.get()}px`)}></div>
					</div>
				</div>
			`;
		};
	}
}
