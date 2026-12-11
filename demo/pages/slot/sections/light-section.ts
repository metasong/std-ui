// Light-DOM slots: `@slotted()` + `slot()` directive, and `@querySlotted` reading the same content.
import { t, tag, UIElement, querySlotted, slot, slotted } from '@std-ui/core';
import { store } from '@std-ui/ext';

@tag('demo-light-card')
@slotted()
export class DemoLightCard extends UIElement {
	readonly slotted = store('');

	@querySlotted<HTMLElement>({ selector: '*' }) defaultChildren!: HTMLElement[];
	@querySlotted<HTMLElement>({ slot: 'title', selector: '*' }) titleChildren!: HTMLElement[];

	protected override template() {
		return () => {
			return t`
				<article class="demo-slot-card">
					<header>${slot('title', t`<em>(no title)</em>`)}</header>
					<div class="body">${slot()}</div>
					<footer>${slot('footer', t`<small>default footer (fallback)</small>`)}</footer>
					<button type="button" @click=${() => this.slotted.set(
						`title: ${this.titleChildren.length}, default elements: ${this.defaultChildren.length}`,
					)}>count slotted</button>
					<small>${this.slotted}</small>
				</article>
			`;
		};
	}
}

@tag('demo-slot-light-section')
export class DemoSlotLightSection extends UIElement {
	protected override template() {
		return () => {
			return t`
				<section class="demo-slot-block" id="light">
					<h2>Light DOM <code>slot()</code></h2>
					<p class="desc">
						Default <code>UIElement</code> (no shadow root). <code>@slotted()</code> captures the parent's
						children on connect and <code>slot()</code> moves them into place. Global page styles still apply.
					</p>
					<demo-light-card>
						<h3 slot="title">Card with title</h3>
						<p>Default-slot paragraph.</p>
						<p>Second paragraph.</p>
						<small slot="footer">Custom footer</small>
					</demo-light-card>
					<demo-light-card>
						<p>No title, no footer: fallbacks render.</p>
					</demo-light-card>
				</section>
			`;
		};
	}
}
