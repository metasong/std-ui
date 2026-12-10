// Linking signals, two ways in: the `link()` directive (source signal -> the signal held by an element property) and
// the `linkSignal()` function (derived signal, or two existing signals). The function is what the directive calls.
import { link, linkSignal, state, t, tag, UIElement } from '@std-ui/core';

@tag('demo-feat-link-field')
export class DemoFeatLinkField extends UIElement {
	// `.value=${sig}` would only write a number into this; `link()` keeps this signal and the source in sync.
	readonly value = state(0);

	protected override template() {
		return () => {
			return t`
				<input type="number" step="any" .value=${this.value}
					@input=${(e: Event) => this.value.set(Number((e.target as HTMLInputElement).value))} />
			`;
		};
	}
}

@tag('demo-feat-link-directive')
export class DemoFeatLinkDirective extends UIElement {
	readonly oneWay = state(1);
	readonly celsius = state(20);
	readonly followed = state(1);

	protected override template() {
		return () => {
			return t`
				<div>
					<div class="demo-block">
						<h4>One-way (twoWay: false)</h4>
						<p>
							<button type="button" @click=${() => this.oneWay.update((n) => n + 1)}>source +1</button>
							source: <b>${this.oneWay}</b>
							<demo-feat-link-field .value=${link(this.oneWay, { twoWay: false })}></demo-feat-link-field>
							typing in the field does not change the source
						</p>
					</div>

					<div class="demo-block">
						<h4>Two-way with convert</h4>
						<p>
							Celsius (source): <b>${this.celsius}</b>
							<button type="button" @click=${() => this.celsius.update((n) => n + 1)}>+1 °C</button>
							<br />
							Fahrenheit (field):
							<demo-feat-link-field .value=${link(this.celsius, {
								convert: (c: number) => c * 9 / 5 + 32,
								convertBack: (f: number) => (f - 32) * 5 / 9,
							})}></demo-feat-link-field>
						</p>
					</div>

					<div class="demo-block">
						<h4>Cut: follow until the first edit</h4>
						<p>
							<button type="button" @click=${() => this.followed.update((n) => n + 1)}>source +1</button>
							source: <b>${this.followed}</b>
							<demo-feat-link-field .value=${link(this.followed, { twoWay: false, cut: { toTarget: 'target' } })}></demo-feat-link-field>
							edit the field once and the source stops reaching it
						</p>
					</div>
				</div>
			`;
		};
	}
}

@tag('demo-feat-link-function')
export class DemoFeatLinkFunction extends UIElement {
	// Derived: follows `base`; `set()` overrides until `base` changes.
	readonly base = state(1);
	readonly derived = linkSignal(this.base);

	// Two existing signals, kept in sync both ways while this element is connected.
	readonly a = state(10);
	readonly b = state(0);
	#unlink: (() => void) | undefined;

	protected override connect(): void {
		this.#unlink = linkSignal(this.a, this.b, { twoWay: true });
	}

	protected override disconnect(): void {
		this.#unlink?.();
		this.#unlink = undefined;
	}

	protected override template() {
		return () => {
			return t`
				<div>
					<div class="demo-block">
						<h4>linkSignal(source): a signal that follows another</h4>
						<p>
							base: <b>${this.base}</b>, derived: <b>${this.derived}</b>
							<button type="button" @click=${() => this.base.update((n) => n + 1)}>base +1</button>
							<button type="button" @click=${() => this.derived.set(100)}>derived = 100</button>
							derived keeps 100 until base changes
						</p>
					</div>

					<div class="demo-block">
						<h4>linkSignal(a, b, { twoWay: true }): two existing signals</h4>
						<p>
							a: <b>${this.a}</b>, b: <b>${this.b}</b>
							<button type="button" @click=${() => this.a.update((n) => n + 1)}>a +1</button>
							<button type="button" @click=${() => this.b.update((n) => n + 1)}>b +1</button>
						</p>
					</div>
				</div>
			`;
		};
	}
}

@tag('demo-feat-link-section')
export class DemoFeatLinkSection extends UIElement {
	protected override template() {
		return () => {
			return t`
				<section id="link">
					<h2>Linking signals</h2>
					<p class="desc">
						<code>linkSignal</code> links signals in code; <code>link()</code> does the same in a template, between
						a source and the signal an element property holds. Both are one-way by default and take
						<code>twoWay</code>, <code>convert</code>, <code>convertBack</code> and <code>cut</code>.
					</p>
					<h3>link() directive</h3>
					<demo-feat-link-directive></demo-feat-link-directive>
					<h3>linkSignal() function</h3>
					<demo-feat-link-function></demo-feat-link-function>
				</section>
			`;
		};
	}
}
