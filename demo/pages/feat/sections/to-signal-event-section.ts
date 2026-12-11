// DOM events as signals: `fromEventState` reads on subscribe and on each event, `fromEvent` emits the event itself.
import { t, tag, UIElement } from '@std-ui/core';
import { fromEvent, fromEventState, toSignal, type ToSignal } from '@std-ui/ext';

@tag('demo-feat-to-signal-event')
export class DemoFeatToSignalEvent extends UIElement {
	#width?: ToSignal<number | undefined>;
	#click?: ToSignal<MouseEvent | null>;

	// `connect()` is untracked and re-runs on reconnect, so subscribe here and dispose via `onDisconnect()`.
	protected override connect(): void {
		const width = this.#width = toSignal(fromEventState(window, 'resize', () => window.innerWidth));
		this.onDisconnect(() => width.dispose());
		const click = this.#click = toSignal(fromEvent<MouseEvent>(this, 'click'), { initialValue: null });
		this.onDisconnect(() => click.dispose());
	}

	protected override template() {
		return () => {
			const click = this.#click?.get();
			return t`
				<div>
					<p>window width: <b>${this.#width?.get()}</b>px (resize the window)</p>
					<p>last click: <b>${click ? `${click.clientX}, ${click.clientY}` : 'none yet'}</b> (click anywhere here)</p>
				</div>
			`;
		};
	}
}

@tag('demo-feat-to-signal-event-section')
export class DemoFeatToSignalEventSection extends UIElement {
	protected override template() {
		return () => {
			return t`
				<section id="to-signal-event">
					<h2>DOM events to signals</h2>
					<p class="desc">
						<code>fromEventState</code> turns an event into a <code>Subscribable</code> that also reads once on
						subscribe, so the width is right before any resize. <code>fromEvent</code> emits the event itself,
						so it needs an <code>initialValue</code>. Removing the element detaches both listeners.
					</p>
					<demo-feat-to-signal-event class="demo-block"></demo-feat-to-signal-event>
				</section>
			`;
		};
	}
}
