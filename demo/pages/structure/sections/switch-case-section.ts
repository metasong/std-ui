// switchCase caches branches by default: leaving a tab keeps its DOM, so typed text survives a round trip.
import { state, switchCase, t, tag, UIElement } from '@std-ui/core';

type Tab = 'a' | 'b' | 'c';

@tag('demo-structure-switch-case')
export class DemoStructureSwitchCase extends UIElement {
	readonly tab = state<Tab>('a');
	readonly cached = state(true);
	readonly templateRuns = state(0);

	// A plain-state write from a microtask, so the template is not tracking when it happens.
	readonly #bump = () => queueMicrotask(() => this.templateRuns.update((v) => v + 1));

	protected override template() {
		return () => {
			this.#bump();
			const cache = this.cached.get();
			return t`
				<div>
					${(['a', 'b', 'c'] as const).map(
						(k) => t`<button type="button" @click=${() => this.tab.set(k)}>${k}</button>`,
					)}
					<label><input type="checkbox" ?checked=${cache} @change=${() => this.cached.update((v) => !v)} /> cache</label>
					${switchCase(
						this.tab,
						{
							a: () => t`<p>A: <input placeholder="type here, switch tabs, come back" /></p>`,
							b: () => t`<p>B: <input placeholder="separate input" /></p>`,
							default: () => t`<p>No tab for this key.</p>`,
						},
						{ cache },
					)}
					<p>template ran <b>${this.templateRuns}</b></p>
				</div>
			`;
		};
	}
}

@tag('demo-structure-switch-case-section')
export class DemoStructureSwitchCaseSection extends UIElement {
	protected override template() {
		return () => {
			return t`
				<section id="switch-case">
					<h2>switchCase</h2>
					<p class="desc">
						Type in tab A, go to B and back: with cache on the text survives. Untick cache and the option applies on the next
						render. Tab <code>c</code> has no case, so <code>default</code> renders.
					</p>
					<demo-structure-switch-case></demo-structure-switch-case>
				</section>
			`;
		};
	}
}
