// The whole component: no decorators, no build step.
import { defineElement, state, t, UIElement } from '@std-ui/core';

class CounterButton extends UIElement {
	readonly count = state(0);

	protected override template() {
		return () => t`<button @click=${() => this.count.set(this.count.get() + 1)}>Clicked ${this.count.get()} times</button>`;
	}
}

defineElement('counter-button', CounterButton);
