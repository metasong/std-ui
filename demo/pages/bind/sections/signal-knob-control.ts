// Toy control whose `.level` property is itself a `store()` signal; `bind()` reads it by calling it
// and writes it with `.set()`. Emits `level-change` on user edits only.
import { t, tag, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';

@tag('demo-bind-signal-knob')
export class DemoBindSignalKnob extends UIElement {
	level = store(0);

	#bump(delta: number): void {
		this.level.update(n => n + delta);
		this.dispatchEvent(new Event('level-change', { bubbles: true }));
	}

	protected override template() {
		return () => {
			return t`
				<button type="button" @click=${() => this.#bump(-1)}>−</button>
				<span class="demo-bind-knob__readout">level ${this.level.get()}</span>
				<button type="button" @click=${() => this.#bump(1)}>+</button>
			`;
		};
	}
}
