// A/B tool for render hot paths, complementing `parts/signal-binding.perf.ts` (which compares plain vs signal
// values). This one adds directive positions and works for any change:
//   1. on the old code:  `npm run bench:save`   (stores results in `.bench-baseline/`, which is gitignored)
//   2. on the new code:  `npm run bench`        (prints each benchmark next to its stored baseline)
// jsdom timings are noisy (identical code differed by 10-15% between two processes) and DOM cost dominates, so this
// catches allocation-level and algorithmic differences, not absolute browser numbers. Repeat a pair before trusting
// a difference under about 15%.
import { test } from 'vitest';
import { classMap, ref } from '../../index.js';
import { render, t } from './index.js';

const ROWS = 500;
const SAVE = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_BENCH_SAVE === '1';

const plainRow = (i: number, v: number) =>
	t`<li class=${'c' + (i + v)}>${i + v}<b>${'x' + (i + v)}</b><i ?hidden=${(i + v) % 2 === 0} .title=${'t' + (i + v)}></i><u>${i}</u></li>`;
const plainList = (v: number) => t`<ul>${Array.from({ length: ROWS }, (_, i) => plainRow(i, v))}</ul>`;

// A directive in every row: the path where a part first needs its directive slot.
const directiveRow = (i: number, v: number) =>
	t`<li ${ref(() => {})} class=${classMap({ on: (i + v) % 2 === 0, off: (i + v) % 2 === 1 })}>${i + v}</li>`;
const directiveList = (v: number) => t`<ul>${Array.from({ length: ROWS }, (_, i) => directiveRow(i, v))}</ul>`;

const scenarios = {
	[`plain bindings, ${ROWS} rows x 6 parts`]: plainList,
	[`directive bindings, ${ROWS} rows x 2 directives`]: directiveList,
};

for (const [name, list] of Object.entries(scenarios)) {
	for (const [what, run] of [
		['create', () => { render(list(0), document.createElement('div')); }],
		['update', (() => {
			const host = document.createElement('div');
			render(list(0), host);
			let v = 0;
			return () => { render(list(++v), host); };
		})()],
	] as const) {
		const file = `./.bench-baseline/${name.split(',')[0]!.replace(/\W+/g, '-')}-${what}.json`;
		test(`${name}: ${what}`, async ({ bench }) => {
			if (SAVE) await bench('baseline', { writeResult: file }, run).run();
			else await bench.compare(bench('current', run), bench.from('baseline', file));
		});
	}
}
