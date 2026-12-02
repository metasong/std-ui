// Horizontal scroll: a carousel of 2,000 cards. Starring a card edits one row; adding at the start keeps the view in place.
import { computed, tag, t, UIElement } from '@std-ui/core';
import { store, virtualize, virtualizer } from '@std-ui/ext';
import { virtualizeListStyles } from '../../../shared/virtualize-list-styles.js';

const TOPICS = ['Aurora', 'Basalt', 'Cobalt', 'Dune', 'Ember', 'Fjord', 'Glacier', 'Harbor'];

interface Card {
	id: number;
	title: string;
	hue: number;
	starred: boolean;
}

@tag('demo-virtualize-horizontal')
export class DemoVirtualizeHorizontal extends UIElement {
	static override styles = virtualizeListStyles;

	// `id` identifies a card, not its place: cards added at the start shift every position but keep their ids.
	readonly #cards = store<Card[]>(
		Array.from({ length: 2_000 }, (_, i) => ({ id: 7000 + i, title: `${TOPICS[i % TOPICS.length]} ${i}`, hue: (i * 37) % 360, starred: false })),
		{ key: (c: Card) => c.id },
	);
	readonly #v = virtualizer(this.#cards, { direction: 'horizontal', itemSize: 148, extraRows: 3 });
	#added = 0;

	protected override template() {
		return () => {
			return t`
				<h2 id="horizontal">Horizontal list</h2>
				<p class="desc">
					<code>direction: 'horizontal'</code> — window follows <code>scrollLeft</code>. Fixed card width via <code>itemSize</code>.
					Scroll a little, then add cards at the start: they are inserted before the view and the cards you are looking at stay put.
				</p>
				<div class="demo-actions">
					<button type="button" class="tonal" @click=${() => this.#v.scrollTo(0)}>Start</button>
					<button type="button" class="tonal" @click="${() => this.#v.scrollTo(1000, { align: 'center' })}">Card 1000</button>
					<button type="button" class="tonal" @click="${() => this.#v.scrollTo(1999, { align: 'end' })}">End</button>
					<button type="button" @click=${() => this.#addAtStart(3)}>Add 3 at the start</button>
				</div>
				<div class="demo-v-scroller demo-v-scroller-x" style="overflow-x: auto; overflow-y: hidden; padding: 8px">
					<div class="demo-v-h-track">
						${virtualize(
							this.#v,
							(c) => t`
								<div class="demo-v-card" style="width: 148px; background: hsl(${c.hue.peek()} 55% 82%); color: #222; flex-direction: column; gap: 4px">
									<span>${c.title}</span>
									<button type="button" class="tonal" @click=${() => c.starred.set(!c.starred.peek())}>${computed(() => (c.starred.get() ? '★ Starred' : '☆ Star'))}</button>
								</div>
							`,
						)}
					</div>
				</div>
			`;
		};
	}

	#addAtStart(count: number): void {
		const cards = Array.from({ length: count }, () => {
			const n = ++this.#added;
			return { id: -n, title: `New ${n}`, hue: (n * 53) % 360, starred: false };
		});
		this.#cards.unshift(...cards);
	}
}
