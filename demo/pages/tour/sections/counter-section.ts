// Demonstrates: `state`/`computed`, `UIElement.template()` re-rendering on signal change,
// `@click` event binding, `?disabled` boolean-attribute binding.
import { tag, t, UIElement } from '@std-ui/core';
import { computed } from '@std-ui/core';
import { store } from '@std-ui/ext';

const count = store(0);
const label = computed(() => (count.get() < 2 ? 'click' : 'clicks'));

@tag('demo-counter-section')
export class DemoCounterSection extends UIElement {
	protected override template() {
		return () => {
			return t`
				<h2>Signals + templates</h2>
				<p class="desc"><code>store</code>, <code>computed</code>, <code>html</code>/<code>render</code> — the template re-renders in place whenever a read signal changes.</p>
				<p><strong>${count.get()}</strong> ${label.get()}</p>
				<div class="demo-actions">
					<button type="button" @click=${() => count.update(n => n + 1)}>+1</button>
					<button type="button" class="tonal" @click=${() => count.set(0)} ?disabled=${count.get() === 0}>reset</button>
				</div>
			`;
		};
	}
}
