// match picks the first predicate that is true. Moving the score inside one range keeps the same branch, so the
// branch function does not run again.
import { match, state, t, tag, UIElement } from '@std-ui/core';

@tag('demo-structure-match')
export class DemoStructureMatch extends UIElement {
	readonly score = state(50);
	readonly armRuns = state(0);

	readonly #bump = () => queueMicrotask(() => this.armRuns.update((v) => v + 1));

	protected override template() {
		return () => {
			const arm = (label: string) => () => {
				this.#bump();
				return t`<p>grade: <b>${label}</b></p>`;
			};
			return t`
				<div>
					<input type="range" min="0" max="100" .value=${String(this.score.peek())}
						@input=${(e: Event) => this.score.set(Number((e.target as HTMLInputElement).value))} />
					<p>score: <b>${this.score}</b></p>
					${match(
						this.score,
						[
							[(s) => s >= 90, arm('A')],
							[(s) => s >= 70, arm('B')],
							[(s) => s >= 50, arm('C')],
						],
						arm('F'),
					)}
					<p>branch function ran <b>${this.armRuns}</b></p>
				</div>
			`;
		};
	}
}

@tag('demo-structure-match-section')
export class DemoStructureMatchSection extends UIElement {
	protected override template() {
		return () => {
			return t`
				<section id="match">
					<h2>match</h2>
					<p class="desc">
						Drag inside one range (for example 70 to 89): the grade and the counter stay put. Cross a boundary and the branch
						runs.
					</p>
					<demo-structure-match></demo-structure-match>
				</section>
			`;
		};
	}
}
