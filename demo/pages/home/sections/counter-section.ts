// The same counter dressed up as a clock: the logic is still one signal, the look is scoped CSS.
import { css, state, t, tag, UIElement } from '@std-ui/core';

const STEPS = 12;
const mood = (n: number) => (n === 0 ? 'Tap + to start the clock' : n < STEPS ? 'Tick, tick' : n < 3 * STEPS ? 'Time flies' : 'Timeless');

@tag('clock-counter')
class ClockCounter extends UIElement {
	static override shadowRootOptions = { mode: 'open' } as const;
	static override styles = css`
		:host { display: block; --a: var(--std-sys-color-primary, #6750a4); --b: var(--std-sys-color-tertiary, #7d5260); }
		.card {
			display: grid; justify-items: center; gap: 1.25rem; padding: 2.5rem 1.5rem 2rem; border-radius: 28px;
			border: 1px solid var(--std-sys-color-outline-variant, #cac4d0);
			background:
				radial-gradient(70% 90% at 50% 0%, color-mix(in srgb, var(--a) 20%, transparent), transparent 70%),
				var(--std-sys-color-surface-container-low, #f7f2fa);
		}
		.face {
			position: relative; width: min(14rem, 64vw); aspect-ratio: 1; border-radius: 50%;
			background: radial-gradient(circle at 35% 30%, var(--std-sys-color-surface-container-lowest, #fff), var(--std-sys-color-surface-container, #f3edf7));
			box-shadow: inset 0 0 0 1px var(--std-sys-color-outline-variant, #cac4d0), 0 24px 44px -22px color-mix(in srgb, var(--a) 65%, transparent);
		}
		.tick { position: absolute; inset: 0; transform: rotate(calc(var(--i) * 30deg)); }
		.tick::before {
			content: ''; position: absolute; top: 5%; left: 50%; width: 4px; height: 9%; margin-left: -2px; border-radius: 2px;
			background: color-mix(in srgb, var(--a) 18%, transparent); transition: background 0.3s, box-shadow 0.3s;
		}
		.tick.on::before { background: linear-gradient(var(--a), var(--b)); box-shadow: 0 0 8px color-mix(in srgb, var(--a) 70%, transparent); }
		.hand { position: absolute; inset: 0; transform: rotate(var(--turn)); transition: transform 0.6s cubic-bezier(0.3, 1.5, 0.5, 1); }
		.hand::before {
			content: ''; position: absolute; top: 17%; left: 50%; width: 5px; height: 33%; margin-left: -2.5px; border-radius: 3px;
			background: linear-gradient(var(--a), var(--b));
		}
		.hub { position: absolute; top: 50%; left: 50%; width: 1.1rem; height: 1.1rem; margin: -0.55rem; border-radius: 50%; background: var(--b); box-shadow: 0 0 0 4px var(--std-sys-color-surface-container-lowest, #fff); }
		.read { display: flex; align-items: baseline; justify-content: center; gap: 0.6rem; }
		.n {
			font: 700 clamp(3rem, 10vw, 4rem)/1 var(--std-ref-typeface-brand, Roboto, system-ui, sans-serif);
			letter-spacing: -0.03em; font-variant-numeric: tabular-nums; color: transparent; -webkit-background-clip: text; background-clip: text;
			background-image: linear-gradient(135deg, var(--a), var(--b));
		}
		/* Two identical keyframes under different names, so the animation restarts on every change. */
		.n[data-odd='0'] { animation: pop-a 0.4s cubic-bezier(0.2, 1.4, 0.4, 1); }
		.n[data-odd='1'] { animation: pop-b 0.4s cubic-bezier(0.2, 1.4, 0.4, 1); }
		@keyframes pop-a { 0% { transform: scale(0.7); } 100% { transform: scale(1); } }
		@keyframes pop-b { 0% { transform: scale(0.7); } 100% { transform: scale(1); } }
		.lap { font-size: 0.85rem; font-weight: 600; color: var(--b); }
		.mood { margin: -0.75rem 0 0; min-height: 1.5em; font-size: 1.05rem; font-weight: 500; color: var(--std-sys-color-on-surface-variant, #49454f); }
		.row { display: flex; align-items: center; gap: 1rem; }
		button { font: inherit; border: 0; cursor: pointer; transition: transform 0.15s, box-shadow 0.2s, opacity 0.2s; }
		button:focus-visible { outline: 3px solid color-mix(in srgb, var(--a) 60%, transparent); outline-offset: 3px; }
		button:active:not(:disabled) { transform: scale(0.92); }
		button:disabled { opacity: 0.35; cursor: default; }
		.round { width: 3rem; height: 3rem; border-radius: 50%; font-size: 1.5rem; line-height: 1; background: var(--std-sys-color-surface-container-highest, #e6e0e9); color: var(--std-sys-color-on-surface, #1d1b20); }
		.main {
			width: 4.5rem; height: 4.5rem; border-radius: 50%; font-size: 2.25rem; line-height: 1; color: #fff;
			background: linear-gradient(135deg, var(--a), var(--b)); box-shadow: 0 10px 24px -8px color-mix(in srgb, var(--a) 70%, transparent);
		}
		.main:hover { transform: translateY(-2px) scale(1.06); box-shadow: 0 16px 30px -8px color-mix(in srgb, var(--a) 80%, transparent); }
		.reset { background: none; font-size: 0.85rem; font-weight: 500; color: var(--std-sys-color-on-surface-variant, #49454f); text-decoration: underline; text-underline-offset: 3px; }
		@media (prefers-reduced-motion: reduce) { .n, .hand, .tick::before, button { animation: none !important; transition: none !important; } }
	`;

	readonly count = state(0);

	protected override template() {
		const add = (by: number) => this.count.set(Math.max(0, this.count.get() + by));
		return () => {
			const n = this.count.get();
			const laps = Math.floor(n / STEPS);
			return t`
				<div class="card">
					<div class="face">
						${Array.from({ length: STEPS }, (_, i) => t`<i class=${i < n % STEPS ? 'tick on' : 'tick'} style="--i:${i}"></i>`)}
						<div class="hand" style="--turn:${n * (360 / STEPS)}deg"></div>
						<div class="hub"></div>
					</div>
					<div class="read">
						<b class="n" role="status" data-odd=${n % 2}>${n}</b>
						<span class="lap">${laps > 0 ? `${laps} lap${laps > 1 ? 's' : ''}` : ''}</span>
					</div>
					<p class="mood">${mood(n)}</p>
					<div class="row">
						<button class="round" aria-label="Decrease" ?disabled=${n === 0} @click=${() => add(-1)}>−</button>
						<button class="main" aria-label="Increase" @click=${() => add(1)}>+</button>
						<button class="reset" ?disabled=${n === 0} @click=${() => this.count.set(0)}>Reset</button>
					</div>
				</div>
			`;
		};
	}
}
