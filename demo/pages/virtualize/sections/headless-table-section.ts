// Headless virtualizer on a real <table>: the padding is two <tr> rows driven by the same numbers, and each <tr> reports
// its height with `measure` because wrapped notes make the rows differ.
import { computed, css, map, ref, t, tag, UIElement } from '@std-ui/core';
import { measure, store, virtualizer } from '@std-ui/ext';
import { virtualizeListStyles } from '../../../shared/virtualize-list-styles.js';

@tag('demo-virtualize-headless-table')
export class DemoVirtualizeHeadlessTable extends UIElement {
	static override styles = [
		virtualizeListStyles,
		css`
			table {
				width: 100%;
				border-collapse: collapse;
				font-size: 0.875rem;
			}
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
			tbody td.pad {
				padding: 0;
				border: 0;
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
		return () => {
			const v = this.#v;
			return t`
				<h2 id="headless-table">Headless virtualizer on a <code>&lt;table&gt;</code></h2>
				<p class="desc">
					20,000 rows of 1 to 4 lines. The padding is two <code>&lt;tr&gt;</code> rows sized from <code>padTop</code>
					and <code>padBottom</code>; each row reports its height with <code>measure</code>; the header is sticky.
				</p>
				<div class="demo-v-scroller demo-v-scroller-y">
					<table>
						<thead><tr><th>#</th><th>Name</th><th>Score</th><th>Notes</th></tr></thead>
						<tbody ${ref(v.list)}>
							<tr aria-hidden="true"><td class="pad" colspan="4" style=${computed(() => `height: ${v.padTop.get()}px`)}></td></tr>
							${map(
								v.slice,
								(r) => t`<tr class="row" ${measure(v, () => v.indexOf(r))}><td>${r.id}</td><td>${r.name}</td><td>${r.score}</td><td class="notes">${r.notes}</td></tr>`,
							)}
							<tr aria-hidden="true"><td class="pad" colspan="4" style=${computed(() => `height: ${v.padBottom.get()}px`)}></td></tr>
						</tbody>
					</table>
				</div>
			`;
		};
	}
}
