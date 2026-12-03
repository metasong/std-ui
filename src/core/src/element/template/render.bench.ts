// A/B tool for render hot paths: run `npm run bench` before and after a change, in the same session. jsdom timings
// are noisy (about +-10% between runs) and DOM cost dominates, so this catches allocation-level and algorithmic
// differences, not absolute browser numbers.
import { bench, describe } from 'vitest';
import { classMap, ref } from '../../index.js';
import { render, t } from './index.js';

const ROWS = 500;
const options = { time: 1500, warmupTime: 300 };

const plainRow = (i: number, v: number) =>
	t`<li class=${'c' + (i + v)}>${i + v}<b>${'x' + (i + v)}</b><i ?hidden=${(i + v) % 2 === 0} .title=${'t' + (i + v)}></i><u>${i}</u></li>`;
const plainList = (v: number) => t`<ul>${Array.from({ length: ROWS }, (_, i) => plainRow(i, v))}</ul>`;

// Directive positions in every row: the path where a part first needs its directive slot.
const directiveRow = (i: number, v: number) =>
	t`<li ${ref(() => {})} class=${classMap({ on: (i + v) % 2 === 0, off: (i + v) % 2 === 1 })}>${i + v}</li>`;
const directiveList = (v: number) => t`<ul>${Array.from({ length: ROWS }, (_, i) => directiveRow(i, v))}</ul>`;

function suite(name: string, list: (v: number) => ReturnType<typeof plainList>): void {
	describe(name, () => {
		bench('create', () => {
			render(list(0), document.createElement('div'));
		}, options);

		const host = document.createElement('div');
		render(list(0), host);
		let v = 0;
		bench('update (every value changes)', () => {
			render(list(++v), host);
		}, options);
	});
}

suite(`plain bindings, ${ROWS} rows x 6 parts`, plainList);
suite(`directive bindings, ${ROWS} rows x 2 directives`, directiveList);
