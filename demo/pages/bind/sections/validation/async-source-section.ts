// A value that arrives later (a promise / observable) behaves like any checked node. `toStore(source)` carries a
// source-only `plan.check` (errors / pending / valid, never throws); `check()` upgrades that same object, so the
// same path then also holds the validators, and the parent form aggregates it. Nothing to read: use the three
// buttons to play the server, then watch the status lines and the Submit button.
//   Load free / Load expired   the source emits; the validator on `plan` runs on the value
//   Fail                       the source errors: no throw, one customError, `valid` stays false (terminal)
//   Start over                 builds a fresh source
import { state, subtle, t, tag, UIElement } from '@std-ui/core';
import { check, flags, formBind, required, store, toStore } from '@std-ui/ext';

interface Observer { next?(value: string): void; error?(error: unknown): void }

function makeModel() {
	let observer: Observer = {};
	const feed = {
		subscribe(o: Observer) {
			observer = o;
			return { unsubscribe() {} };
		},
	};
	// A source node has no setter, so the plan is a read-only member of the tree.
	const plan = toStore(feed, { initialValue: '' });
	const form = check(store({ name: '', plan }));
	form.name.check.validators.set([required<string>('Name is required')]);
	form.plan.check.validators.set([(v: string) => (v === 'expired' ? { flag: flags.customError, message: 'Plan is expired' } : undefined)]);	return { form, emit: (v: string) => observer.next?.(v), fail: () => observer.error?.(new Error('Server unreachable')) };
}

const status = (c: { errors: { get(): { message: string }[] }; pending: { get(): boolean }; valid: { get(): boolean } }) =>
	`pending: ${c.pending.get()}  valid: ${c.valid.get()}  errors: ${c.errors.get().map(e => e.message).join(', ') || 'none'}`;

@tag('demo-bind-async-source-section')
export class DemoBindAsyncSourceSection extends UIElement {
	// Elements are created while their parent renders (a reactive context), where `toStore` refuses to subscribe.
	readonly model = state(subtle.untrack(makeModel));

	protected override template() {
		return () => {
			const { form, emit, fail } = this.model.get();
			return t`
				<section class="demo-bind-block" id="async-source">
					<h2>Async source: pending and errors</h2>
					<p class="desc">
						<code>plan</code> comes from a source. While it loads it is pending (so the form is not valid), a failure
						is reported as an error instead of throwing, and both bubble up to the form.
					</p>

					<label class="demo-bind-field">
						Name
						<input type="text" .value=${formBind(form.name)} />
					</label>
					<p class="demo-bind-mirror">name.check: <code>${status(form.name.check)}</code></p>

					<div class="demo-actions">
						<button type="button" @click=${() => emit('free')}>Load free</button>
						<button type="button" @click=${() => emit('expired')}>Load expired</button>
						<button type="button" @click=${() => fail()}>Fail</button>
						<button type="button" class="tonal" @click=${() => this.model.set(makeModel())}>Start over</button>
					</div>
					<p class="demo-bind-mirror">plan: <code>${String(safe(() => form.plan.get()))}</code></p>
					<p class="demo-bind-mirror">plan.check: <code>${status(form.plan.check)}</code></p>
					<p class="demo-bind-mirror">form.check: <code>${status(form.check)}</code></p>

					<div class="demo-actions">
						<button type="button" ?disabled=${!form.check.valid.get()}>Submit</button>
					</div>
				</section>
			`;
		};
	}
}

/** Reading a failed source's value throws; the status lines above never do. */
function safe<T>(read: () => T): T | string {
	try {
		return read();
	} catch (e) {
		return `throws: ${(e as Error).message}`;
	}
}
