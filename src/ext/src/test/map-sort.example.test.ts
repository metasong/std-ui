/**
 * Executable demo for sorting a keyed list with `map()`: see the tour page's keyed-lists section.
 * Run: npm test -- map-sort.example
 */
import { describe, expect, it } from 'vitest';
import { map, t, tag, UIElement } from '@std-ui/core';
import { store } from '../reactive/store/index.js';

type Chore = { id: string; label: string };

describe('doc: map keeps row DOM when a keyed state list is reordered', () => {
	it('checkbox and <li> stay tied to chore id after sort', async () => {
		@tag('sortable-chores')
		class SortableChores extends UIElement {
			// `key` makes `set()` match chores by id, so a sort keeps each chore's node, and `map()` its DOM.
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
						<p>Chore list — sort and the rows move; keyed rows keep their controls.</p>
						<button type="button" data-action="az" @click=${() => this.sortByLabel(1)}>A → Z</button>
						<button type="button" data-action="za" @click=${() => this.sortByLabel(-1)}>Z → A</button>
						<ul>
							${map(
								this.chores,
								(c) => t`
									<li data-id=${c.id}>
										<label><input type="checkbox" /> ${c.id}) ${c.label}</label>
									</li>
								`,
							)}
						</ul>
					`;
				};
			}

			private sortByLabel(dir: 1 | -1) {
				this.chores.set([...this.chores.peek()].sort((a, b) => a.label.localeCompare(b.label) * dir));
			}
		}

		const el = document.createElement('sortable-chores') as SortableChores;
		document.body.appendChild(el);
		await el.updateComplete;

		const liWalk = el.querySelector('li[data-id="walk"]')!;
		const checkbox = liWalk.querySelector('input')! as HTMLInputElement;
		checkbox.checked = true;

		el.querySelector<HTMLButtonElement>('[data-action="az"]')!.click();
		await el.updateComplete;
		await new Promise((resolve) => setTimeout(resolve)); // let the microtask-batched list effect run

		expect(Array.from(el.querySelectorAll('li')).map((li) => li.getAttribute('data-id'))).toEqual([
			'mail',
			'read',
			'walk',
			'wash',
		]);

		const liWalkAfter = el.querySelector('li[data-id="walk"]')!;
		expect(liWalkAfter).toBe(liWalk);
		expect(liWalkAfter.querySelector('input')).toBe(checkbox);
		expect(checkbox.checked).toBe(true);

		el.remove();
	});
});
