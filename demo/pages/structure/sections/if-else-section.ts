// ifElse on a signal: the directive owns one effect. A change that keeps the same branch skips everything, and a
// signal bound inside a branch updates only that text node.
import { ifElse, state, t, tag, UIElement } from '@std-ui/core';

@tag('demo-structure-if-else')
export class DemoStructureIfElse extends UIElement {
	readonly n = state(1);
	readonly count = state(0);
	// Counters are bound as signals, so writing them never re-runs template(); written from a microtask so no
	// effect is tracking at that moment.
	readonly templateRuns = state(0);
	readonly armRuns = state(0);

	readonly #bump = (s: { update(fn: (v: number) => number): unknown }) => queueMicrotask(() => s.update((v) => v + 1));

	protected override template() {
		return () => {
			this.#bump(this.templateRuns);
			return t`
				<div>
					<button type="button" @click=${() => this.n.update((v) => v + 1)}>n +1 (still truthy)</button>
					<button type="button" @click=${() => this.n.set(this.n.peek() ? 0 : 1)}>toggle n (0 / 1)</button>
					<button type="button" @click=${() => this.count.update((v) => v + 1)}>count +1</button>
					${ifElse(
						this.n,
						() => {
							this.#bump(this.armRuns);
							return t`<p>then-branch, count: <b>${this.count}</b></p>`;
						},
						() => t`<p>else-branch</p>`,
					)}
					<p>template ran <b>${this.templateRuns}</b>, then-branch ran <b>${this.armRuns}</b></p>
				</div>
			`;
		};
	}
}

@tag('demo-structure-if-else-section')
export class DemoStructureIfElseSection extends UIElement {
	protected override template() {
		return () => {
			return t`
				<section id="if-else">
					<h2>ifElse</h2>
					<p class="desc">
						<code>n +1</code> keeps the same branch: nothing runs. <code>count +1</code> updates only the count text, not
						the branch. <code>toggle n</code> switches branch, so the branch function runs. The template never re-runs.
					</p>
					<demo-structure-if-else></demo-structure-if-else>
				</section>
			`;
		};
	}
}
