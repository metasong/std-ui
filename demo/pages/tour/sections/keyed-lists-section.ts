// Demonstrates: `map` over a keyed store: rows keep their DOM when the list changes order.
import { css, map, tag, t, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';

type Chore = { id: string; label: string };

@tag('demo-keyed-lists-section')
export class DemoKeyedListsSection extends UIElement {
	static override styles = css`
		.demo-chore-list {
			list-style: none;
			margin: 0;
			padding: 0;
		}

		.demo-chore-item {
			padding: 0.5rem 0;
			border-bottom: 1px solid var(--std-sys-color-outline-variant);
		}

		.demo-chore-item:last-child {
			border-bottom: none;
		}

		.demo-chore-item label {
			display: flex;
			align-items: center;
			gap: 0.75rem;
			cursor: pointer;
		}
	`;

	// `key` makes `set()` match chores by id, so a sort keeps each chore's node and `map()` its DOM.
	readonly chores = store<Chore[]>(
		[
			{ id: 'wash', label: 'Wash dishes' },
			{ id: 'mail', label: 'Check mail' },
			{ id: 'walk', label: 'Walk the dog' },
			{ id: 'read', label: 'Read a chapter' },
		],
		{ key: (c: Chore) => c.id },
	);

	protected override template() {
		return () => {
			return t`
				<h2>Keyed lists (<code>map</code>)</h2>
				<p class="desc">
					Sort the chores, then check a box and sort again — the checkbox stays with the same chore because the store is keyed by <code>id</code>, not list index. The todo section above uses a plain <code>.map()</code> (positional).
				</p>
				<div class="demo-actions">
					<button type="button" @click=${() => this.sortByLabel(1)}>A → Z</button>
					<button type="button" class="tonal" @click=${() => this.sortByLabel(-1)}>Z → A</button>
				</div>
				<ul class="demo-chore-list">
					${map(
						this.chores,
						(c) => t`
							<li class="demo-chore-item" data-id=${c.id}>
								<label>
									<input type="checkbox" />
									<span>${c.id}) ${c.label}</span>
								</label>
							</li>
						`,
					)}
				</ul>
			`;
		};
	}

	private sortByLabel(dir: 1 | -1): void {
		this.chores.set([...this.chores.peek()].sort((a, b) => a.label.localeCompare(b.label) * dir));
	}
}
