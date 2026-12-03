// Demonstrates: `createRef` (one element) and `createRefs` (every row of a `map`, in document order).
import { computed, createRef, createRefs, map, ref, t, tag, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';

type Chore = { id: string; label: string };

@tag('demo-refs-section')
export class DemoRefsSection extends UIElement {
	// Keyed, so a sort moves the existing <li> nodes: `ref` is not re-run, yet `rows.get()` follows the new order.
	readonly chores = store<Chore[]>(
		[
			{ id: 'wash', label: 'Wash dishes' },
			{ id: 'mail', label: 'Check mail' },
			{ id: 'walk', label: 'Walk the dog' },
		],
		{ key: (c: Chore) => c.id },
	);

	readonly input = createRef<HTMLInputElement>();
	readonly rows = createRefs<HTMLLIElement>();
	// Bound as a signal, not read in `template()`: the host would otherwise subscribe to a list that `ref` writes while it renders.
	readonly rowCount = computed(() => this.rows.get().length);

	protected override template() {
		return () => {
			return t`
				<h2>Refs (<code>createRef</code> / <code>createRefs</code>)</h2>
				<p class="desc">
					<code>ref(input)</code> holds one element; <code>ref(rows)</code> collects every row of the <code>map</code>, in document order.
					It notifies on add/remove only, so the badge below counts rows, while <em>highlight first</em> reads the order on demand.
				</p>
				<input class="demo-outlined-field" type="text" placeholder="add a chore, press Enter" ${ref(this.input)} @keydown=${(e: KeyboardEvent) => this.#onKeydown(e)} />
				<span class="demo-badge">${this.rowCount} rows</span>
				<div class="demo-actions">
					<button type="button" @click=${() => this.input.peek()?.focus()}>focus input</button>
					<button type="button" class="tonal" @click=${() => this.#sort()}>sort A → Z</button>
					<button type="button" class="tonal" @click=${() => this.#highlightFirst()}>highlight first</button>
				</div>
				<ul>
					${map(this.chores, c => t`<li ${ref(this.rows)}>${c.label}</li>`)}
				</ul>
			`;
		};
	}

	#onKeydown(e: KeyboardEvent): void {
		const input = this.input.peek();
		const label = input?.value.trim();
		if (e.key !== 'Enter' || !input || !label) return;
		this.chores.set([...this.chores.peek(), { id: crypto.randomUUID(), label }]);
		input.value = '';
	}

	#sort(): void {
		this.chores.set([...this.chores.peek()].sort((a, b) => a.label.localeCompare(b.label)));
	}

	#highlightFirst(): void {
		const [first] = this.rows.peek();
		if (!first) return;
		first.animate([{ background: 'var(--std-sys-color-primary-container)' }, { background: 'transparent' }], 800);
	}
}
