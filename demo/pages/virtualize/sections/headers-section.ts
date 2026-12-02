// Variable row heights + nested sticky section headers (`isHeader` returning a level).
import { tag, t, UIElement } from '@std-ui/core';
import { measure, store, virtualize, virtualizer } from '@std-ui/ext';
import { virtualizeListStyles } from '../../../shared/virtualize-list-styles.js';

const PARTS = ['Alpha', 'Beta', 'Gamma', 'Delta'];

// Level 1 every 200 rows, level 2 every 25; 0 is a plain row.
const levelAt = (i: number) => (i % 200 === 0 ? 1 : i % 25 === 0 ? 2 : 0);
// Stacked sticky headers need fixed sizes: the level 2 header sticks below the level 1 one (`top` in virtualize.css).
const rowSize = (i: number) => (levelAt(i) === 1 ? 40 : levelAt(i) === 2 ? 32 : 28 + (i % 5) * 6);

@tag('demo-virtualize-headers')
export class DemoVirtualizeHeaders extends UIElement {
	static override styles = virtualizeListStyles;

	readonly #entries = store(
		Array.from({ length: 800 }, (_, i) => ({ i })),
		{ key: (e: { i: number }) => e.i },
	);
	// The row objects are signal trees, so read their fields with peek() when deciding what a row is.
	readonly #v = virtualizer(this.#entries, { isHeader: (e) => levelAt(e.i.peek()), extraRows: 3 });

	protected override template() {
		return () => {
			const v = this.#v;
			return t`
				<h2 id="headers">Nested sticky headers (variable size)</h2>
				<p class="desc">
					<code>isHeader</code> returns a level (1 is the outermost), so the current part and the current section both
					stay rendered (<code>v.pinned</code> holds two indices). <code>position: sticky</code> pins them; the section
					header sits below the part header (<code>demo-v-header-l2</code> sets its <code>top</code>). Row sizes differ and
					no <code>itemSize</code> is set, so sizes are measured by <code>virtualize</code>.
				</p>
				<div class="demo-actions">
					<button type="button" class="tonal" @click="${() => v.scrollTo(350, { align: 'start' })}">Part Beta, section 14</button>
					<button type="button" class="tonal" @click=${() => v.scrollTo(725)}>Part Delta, section 29</button>
				</div>
				<div class="demo-v-scroller demo-v-scroller-y">
					<div>
						${virtualize(v, (e) => {
							const i = e.i.peek();
							const level = levelAt(i);
							if (level) {
								const title = level === 1 ? `Part ${PARTS[i / 200]}` : `Section ${i / 25}`;
								return t`
									<div class="demo-v-header ${level === 2 ? 'demo-v-header-l2' : ''}" style="height: ${String(rowSize(i))}px; box-sizing: border-box">${title} · row ${i}</div>
								`;
							}
							return t`
								<div class="demo-v-row" style="height: ${String(rowSize(i))}px; box-sizing: border-box">
									<span>Item ${i}</span>
								</div>
							`;
						})}
					</div>
				</div>
			`;
		};
	}
}
