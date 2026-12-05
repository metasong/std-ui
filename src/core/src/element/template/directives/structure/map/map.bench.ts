// A/B tool for `map` over a signal of an array, same workflow as `template/render.bench.ts`:
//   1. on the old code:  `npm run bench:save`
//   2. on the new code:  `npm run bench`
// "logged" is a source that reports its edits (`[CHANGES]`) with no `[ROWS]`, like a store raw list; code that ignores
// `[CHANGES]` treats it as a plain signal, so both versions run it.
import { test } from 'vitest';
import { computed, state } from '../../../../../reactive/index.js';
import { whenFlushed } from '../../../../../reactive/effect/scheduler.js';
import { render } from '../../../render.js';
import { t } from '../../../tag-funcs/html/index.js';
import { CHANGES, RowOpType, type RowChangeReader, type RowOp } from './ref-row-source.js';
import { map } from './index.js';

const ROWS = 500;
const SAVE = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_BENCH_SAVE === '1';

const row = (x: string, i: number) => t`<li class=${'c' + i}>${x}<b>${'x' + x}</b><i .title=${'t' + x}></i></li>`;
const items = (v: number) => Array.from({ length: ROWS }, (_, i) => `item${i + v}`);

const plain = () => {
	const list = state(items(0));
	const host = document.createElement('div');
	render(t`<ul>${map(list, row)}</ul>`, host);
	return { list, host };
};

const logged = () => {
	const list = state<string[]>(items(0), { equals: () => false });
	let pending: RowOp<string>[] = [];
	const source = Object.assign(computed(() => [...list.get()]), { // a copy: code that ignores [CHANGES] must see a new array
		[CHANGES]: (): RowChangeReader<string> => ({
			read: () => {
				list.get();
				const ops = pending;
				pending = [];
				return ops;
			},
			release: () => {},
		}),
	});
	const host = document.createElement('div');
	render(t`<ul>${map(source, row)}</ul>`, host);
	const push = (x: string) => {
		const l = list.peek();
		pending.push({ type: RowOpType.Insert, index: l.length, items: [x] });
		l.push(x);
		list.set(l);
	};
	const shift = () => {
		const l = list.peek();
		pending.push({ type: RowOpType.Remove, index: 0, items: [l[0]!] });
		l.shift();
		list.set(l);
	};
	const pop = () => {
		const l = list.peek();
		pending.push({ type: RowOpType.Remove, index: l.length - 1, items: [l[l.length - 1]!] });
		l.pop();
		list.set(l);
	};
	const replace = (index: number, x: string) => {
		const l = list.peek();
		pending.push({ type: RowOpType.Remove, index, items: [l[index]!] }, { type: RowOpType.Insert, index, items: [x] });
		l[index] = x;
		list.set(l);
	};
	return { host, push, shift, pop, replace };
};

const scenarios: Record<string, [string, () => () => unknown | Promise<unknown>][]> = {
	[`map plain signal, ${ROWS} rows`]: [
		['create', () => () => plain()],
		[
			'replace all',
			() => {
				const { list } = plain();
				let v = 0;
				return async () => {
					list.set(items(++v));
					await whenFlushed();
				};
			},
		],
	],
	[`map logged signal, ${ROWS} rows`]: [
		[
			'append one, remove last',
			() => {
				const s = logged();
				let n = 0;
				return async () => {
					s.push('n' + n++);
					s.pop();
					await whenFlushed();
				};
			},
		],
		[
			'replace one item',
			() => {
				const s = logged();
				let n = 0;
				return async () => {
					s.replace(250, 'r' + n++);
					await whenFlushed();
				};
			},
		],
		[
			'append one, drop first (every slot shifts)',
			() => {
				const s = logged();
				let n = 0;
				return async () => {
					s.push('n' + n++);
					s.shift();
					await whenFlushed();
				};
			},
		],
	],
};

for (const [name, runs] of Object.entries(scenarios)) {
	for (const [what, make] of runs) {
		const file = `./.bench-baseline/${name.split(',')[0]!.replace(/\W+/g, '-')}-${what.replace(/\W+/g, '-')}.json`;
		test(`${name}: ${what}`, async ({ bench }) => {
			const run = make();
			if (SAVE) await bench('baseline', { writeResult: file }, run).run();
			else await bench.compare(bench('current', run), bench.from('baseline', file));
		});
	}
}
