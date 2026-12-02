// `virtualize` inside a real <table>: put it in the <tbody> and it renders <tr><td colspan> spacers itself, with the
// column count read from the header row. No itemSize, so the wrapped notes are measured.
import { css, t, tag, UIElement } from '@std-ui/core';
import { store, virtualize, virtualizer } from '@std-ui/ext';
import { virtualizeListStyles } from '../../../shared/virtualize-list-styles.js';

@tag('demo-virtualize-table')
export class DemoVirtualizeTable extends UIElement {
	static override styles = [
		virtualizeListStyles,
		css`
			table {
				width: 100%;
				border-collapse: collapse;
				font-size: 0.875rem;
			}
			/* Plain CSS: this header is outside the list, so the virtualizer's isHeader pinning is not involved. */
			thead th {
				position: sticky;
				top: 0;
				z-index: 1;
				text-align: left;
				padding: 0 12px;
				height: 36px;
				background: var(--std-sys-color-surface-container);
			}
			tbody td {
				padding: 6px 12px;
				border-bottom: 1px solid var(--std-sys-color-outline-variant);
			}
			tbody td.notes {
				white-space: pre-line;
				color: var(--std-sys-color-on-surface-variant);
			}
		`,
	];

	readonly #rows = store(
		Array.from({ length: 20_000 }, (_, id) => ({
			id,
			name: `user ${id}`,
			score: (id * 37) % 101,
			notes: Array.from({ length: 1 + (id % 4) }, (_, n) => `note ${id}.${n + 1}`).join('\n'),
		})),
		{ key: (r: { id: number }) => r.id },
	);
	readonly #v = virtualizer(this.#rows, { extraRows: 6 });

	protected override template() {
		return () => t`
			<h2 id="table">Table with <code>virtualize</code></h2>
			<p class="desc">
				20,000 rows of 1 to 4 lines in a <code>&lt;tbody&gt;</code>. <code>virtualize</code> adds the spacer rows
				and measures the rows. The sticky header is plain CSS (<code>position: sticky</code> on the <code>&lt;th&gt;</code>
				cells, outside the <code>&lt;tbody&gt;</code>), not the virtualizer's <code>isHeader</code> pinning, which is
				for header rows inside the list (see Headers).
			</p>
			<div class="demo-v-scroller demo-v-scroller-y">
				<table>
					<thead><tr><th>#</th><th>Name</th><th>Score</th><th>Notes</th></tr></thead>
					<tbody>
						${virtualize(this.#v, (r) => t`<tr><td>${r.id}</td><td>${r.name}</td><td>${r.score}</td><td class="notes">${r.notes}</td></tr>`)}
					</tbody>
				</table>
			</div>
		`;
	}
}
