// Multi-lane grid (4 columns).
import { tag, t, UIElement } from '@std-ui/core';
import { store, virtualize, virtualizer } from '@std-ui/ext';
import { virtualizeListStyles } from '../../../shared/virtualize-list-styles.js';

@tag('demo-virtualize-grid')
export class DemoVirtualizeGrid extends UIElement {
	static override styles = virtualizeListStyles;

	// A colour swatch per cell: the hue walks the wheel in steps of 37°, so neighbours differ and every tile is checkable.
	readonly #cells = store(
		Array.from({ length: 4_000 }, (_, id) => ({ id, hue: (id * 37) % 360 })),
		{ key: (c: { id: number }) => c.id },
	);
	readonly #v = virtualizer(this.#cells, { itemSize: 72, lanes: 4, extraRows: 2 });

	protected override template() {
		return () => {
			return t`
				<h2 id="grid">Grid (<code>lanes: 4</code>)</h2>
				<p class="desc">4,000 colour swatches in a 4-column grid. Each virtualized row is one grid row (4 items).</p>
				<div class="demo-v-scroller demo-v-scroller-y">
					<div class="demo-v-grid">
						${virtualize(
							this.#v,
							(c) => t`
								<div class="demo-v-tile" style="height: 72px; background: hsl(${c.hue} 55% 42%); color: white">
									#${c.id} · ${c.hue}°
								</div>
							`,
						)}
					</div>
				</div>
			`;
		};
	}
}
