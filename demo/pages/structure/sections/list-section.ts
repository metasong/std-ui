// map over a keyed `store` array: a reorder moves each row's DOM, so text typed in a row stays with its row, and the row
// function runs once per new row, not on every change.
import { bind, map, state, t, tag, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';

interface Todo {
	id: number;
	text: string;
}

interface Task extends Todo {
	done: boolean;
}

@tag('demo-structure-list')
export class DemoStructureList extends UIElement {
	#nextId = 4;
	readonly todos = store<Todo[]>(
		[{ id: 1, text: 'one' }, { id: 2, text: 'two' }, { id: 3, text: 'three' }],
		{ key: (todo: Todo) => todo.id },
	);
	// Counters are bound as signals, so writing them never re-runs template() or the list.
	readonly templateRuns = state(0);
	readonly rowRuns = state(0);

	readonly #bump = (s: { update(fn: (v: number) => number): unknown }) => queueMicrotask(() => s.update((v) => v + 1));

	protected override template() {
		return () => {
			this.#bump(this.templateRuns);
			return t`
				<div>
					<button type="button" @click=${() => this.todos.set(this.todos.peek().reverse())}>reverse</button>
					<button type="button" @click=${() => this.todos.push({ id: this.#nextId, text: `item ${this.#nextId++}` })}>add</button>
					<button type="button" @click=${() => this.todos.remove(0)}>remove first</button>
					<button type="button" @click=${() => this.todos[0]?.text.set('renamed')}>rename first</button>
					<ul>
						${map(
							this.todos,
							(todo) => {
								this.#bump(this.rowRuns);
								return t`<li><input placeholder="type here" /> ${todo.text}</li>`;
							},
							{ empty: () => t`<li>empty</li>` },
						)}
					</ul>
					<p>template ran <b>${this.templateRuns}</b>, row function ran <b>${this.rowRuns}</b></p>
				</div>
			`;
		};
	}
}

// Derived arrays: each is read-only, chains, and is a list the map directive renders keyed.
@tag('demo-structure-derived')
export class DemoStructureDerived extends UIElement {
	#nextId = 4;
	readonly tasks = store<Task[]>(
		[{ id: 1, text: 'write docs', done: false }, { id: 2, text: 'fix bug', done: true }, { id: 3, text: 'ship', done: false }],
		{ key: (task: Task) => task.id },
	);
	readonly onlyOpen = state(false);
	readonly visible = this.tasks.filter((task) => !this.onlyOpen.get() || !task.done);
	readonly sorted = this.visible.toSorted((a, b) => a.text.localeCompare(b.text));
	readonly labels = this.tasks.map((task) => `${task.done ? '✓' : '○'} ${task.text.toUpperCase()}`);

	protected override template() {
		return () => {
			return t`
				<div>
					<label><input type="checkbox" .checked=${bind(this.onlyOpen)} /> only open</label>
					<button type="button" @click=${() => this.tasks.push({ id: this.#nextId, text: `task ${this.#nextId++}`, done: false })}>add</button>
					<p>sorted and filtered, <b>${this.visible.length}</b> shown:</p>
					<ul>
						${map(this.sorted, (task) => t`<li><label><input type="checkbox" .checked=${bind(task.done)} /> ${task.text}</label></li>`)}
					</ul>
					<p>mapped labels:</p>
					<ul>${map(this.labels, (label) => t`<li>${label}</li>`)}</ul>
				</div>
			`;
		};
	}
}

// Edits of a long keyed array: `map` patches only the rows an edit touches, so the row function runs once per new row and
// text typed in any other row stays. `set` replaces the list, so `map` diffs all of it (still keeping each row by key).
@tag('demo-structure-edits')
export class DemoStructureEdits extends UIElement {
	#nextId = 1000;
	readonly items = store<Todo[]>(
		Array.from({ length: 1000 }, (_, id) => ({ id, text: `row ${id}` })),
		{ key: (todo: Todo) => todo.id },
	);
	readonly rowRuns = state(0);

	readonly #bump = (s: { update(fn: (v: number) => number): unknown }) => queueMicrotask(() => s.update((v) => v + 1));
	readonly #add = () => ({ id: this.#nextId, text: `row ${this.#nextId++}` });

	protected override template() {
		return () => t`
			<div>
				<button type="button" @click=${() => this.items.push(this.#add())}>add last</button>
				<button type="button" @click=${() => this.items.unshift(this.#add())}>add first</button>
				<button type="button" @click=${() => this.items.remove(Math.floor(this.items.peek().length / 2))}>remove middle</button>
				<button type="button" @click=${() => this.items.move(0, Math.max(this.items.peek().length - 100, 0), 100)}>move first 100 to end</button>
				<button type="button" @click=${() => this.items.set(this.items.peek())}>set (full diff)</button>
				<ul style="max-height: 160px; overflow: auto">
					${map(this.items, (todo) => {
						this.#bump(this.rowRuns);
						return t`<li><input placeholder="type here" /> ${todo.text}</li>`;
					})}
				</ul>
				<p><b>${this.items.length}</b> rows, row function ran <b>${this.rowRuns}</b></p>
			</div>
		`;
	}
}

const BLOCK = 'border: 1px solid currentColor; border-radius: 8px; padding: 12px 16px; margin: 16px 0;';
// Leaves room for the sticky nav when the "On this page" links scroll here.
const ANCHOR = ' scroll-margin-top: 4rem;';

@tag('demo-structure-list-section')
export class DemoStructureListSection extends UIElement {
	protected override template() {
		return () => {
			return t`
				<section id="map">
					<h2>map</h2>
					<div style=${BLOCK}>
						<h3 style="margin-top: 0">keyed list</h3>
						<p class="desc">
							Type in a row, then <code>reverse</code>: the text moves with its row, because the array has a key. <code>rename
							first</code> updates one text node and runs nothing. <code>add</code> runs the row function once.
						</p>
						<demo-structure-list></demo-structure-list>
					</div>
					<div id="map-derived" style=${BLOCK + ANCHOR}>
						<h3 style="margin-top: 0">derived arrays</h3>
						<p class="desc">
							<code>filter</code>, <code>toSorted</code> and <code>map</code> on the array give derived arrays. Tick a task: it
							leaves the <code>only open</code> view and its label changes, with no template re-run. Each row keeps its DOM.
						</p>
						<demo-structure-derived></demo-structure-derived>
					</div>
					<div id="map-edits" style=${BLOCK + ANCHOR}>
						<h3 style="margin-top: 0">structural edits</h3>
						<p class="desc">
							The array reports what each edit did, so <code>add</code>, <code>remove</code> and <code>move</code> touch only
							those rows, even in a long list. Type in a row, then edit: the text stays, and the row function runs only
							for new rows. <code>set</code> replaces the list, so <code>map</code> diffs all of it once.
						</p>
						<demo-structure-edits></demo-structure-edits>
					</div>
				</section>
			`;
		};
	}
}
