import { describe, expect, it } from 'vitest';
import { Signal } from 'signal-polyfill';
import { CHANGES, map, ROWS, RowOpType, rows, type RowOp, type RowSource } from './index.js';
import { effect } from '../../../../../reactive/effect/effect.js';
import { whenFlushed } from '../../../../../reactive/effect/scheduler.js';
import { computed, state } from '../../../../../reactive/index.js';
import { render } from '../../../render.js';
import { t } from '../../../tag-funcs/html/index.js';

const box = () => document.createElement('div');
const texts = (c: Element) => [...c.querySelectorAll('li')].map(li => li.textContent);

describe('map() over a signal of an array', () => {
	it('renders items, follows the signal, and renders empty', async () => {
		const c = box();
		const list = state(['a', 'b']);
		render(t`<ul>${map(list, x => t`<li>${x}</li>`, { empty: () => t`<li>none</li>` })}</ul>`, c);
		expect(texts(c)).toEqual(['a', 'b']);
		list.set(['a', 'b', 'c']);
		await whenFlushed();
		expect(texts(c)).toEqual(['a', 'b', 'c']);
		list.set(['c']);
		await whenFlushed();
		expect(texts(c)).toEqual(['c']);
		list.set([]);
		await whenFlushed();
		expect(texts(c)).toEqual(['none']);
		list.set(['z']);
		await whenFlushed();
		expect(texts(c)).toEqual(['z']);
	});

	it('passes the index', () => {
		const c = box();
		render(t`<ul>${map(state(['a', 'b']), (x, i) => t`<li>${i}${x}</li>`)}</ul>`, c);
		expect(texts(c)).toEqual(['0a', '1b']);
	});

	it('treats null as empty', () => {
		const c = box();
		render(t`<ul>${map(state<string[] | null>(null), x => t`<li>${x}</li>`)}</ul>`, c);
		expect(texts(c)).toEqual([]);
	});

	it('does not re-run the host template when the list changes', async () => {
		const c = box();
		const list = state([1]);
		let hostRuns = 0;
		const stop = effect(() => {
			hostRuns++;
			render(t`<ul>${map(list, n => t`<li>${n}</li>`)}</ul>`, c);
		});
		list.set([1, 2]);
		await whenFlushed();
		expect(texts(c)).toEqual(['1', '2']);
		expect(hostRuns).toBe(1);
		stop();
	});

	it('re-renders the list, not the host, when a row reads another signal', async () => {
		const c = box();
		const list = state(['a']);
		const suffix = state('!');
		let hostRuns = 0;
		const stop = effect(() => {
			hostRuns++;
			render(t`<ul>${map(list, x => t`<li>${x + suffix.get()}</li>`)}</ul>`, c);
		});
		suffix.set('?');
		await whenFlushed();
		expect(texts(c)).toEqual(['a?']);
		expect(hostRuns).toBe(1);
		stop();
	});

	it('throws for a plain array, in a child position only', () => {
		// @ts-expect-error a plain array is not a signal
		expect(() => render(t`<ul>${map(['a'], x => t`<li>${x}</li>`)}</ul>`, box())).toThrow(/map/);
		expect(() => render(t`<ul class=${map(state([1]), n => n) as never}></ul>`, box())).toThrow(/map/);
	});

	it('uses a fresh row function after the host re-renders', async () => {
		const c = box();
		const list = state(['a']);
		const mark = state('x');
		const stop = effect(() => {
			const m = mark.get();
			render(t`<ul>${map(list, v => t`<li>${v + m}</li>`)}</ul>`, c);
		});
		mark.set('y');
		await whenFlushed();
		expect(texts(c)).toEqual(['ay']);
		stop();
	});
});

interface Row {
	name: ReturnType<typeof state<string>>;
}

const rowSource = (initial: Row[]) => {
	const rows = state<Row[]>(initial);
	const source: RowSource<Row> = { [ROWS]: () => rows.get() };
	return { rows, source };
};
const row = (name: string): Row => ({ name: state(name) });

describe('map() over a row source', () => {
	it('keeps a row\'s DOM when the list reorders', async () => {
		const c = box();
		const [a, b] = [row('a'), row('b')];
		const { rows, source } = rowSource([a, b]);
		render(t`<ul>${map(source, r => t`<li>${r.name}</li>`)}</ul>`, c);
		const [liA, liB] = [...c.querySelectorAll('li')];
		rows.set([b, a]);
		await whenFlushed();
		expect(texts(c)).toEqual(['b', 'a']);
		const [first, second] = [...c.querySelectorAll('li')];
		expect(first).toBe(liB);
		expect(second).toBe(liA);
	});

	it('adds and removes rows', async () => {
		const c = box();
		const [a, b, x] = [row('a'), row('b'), row('x')];
		const { rows, source } = rowSource([a, b]);
		render(t`<ul>${map(source, r => t`<li>${r.name}</li>`)}</ul>`, c);
		rows.set([a, x, b]);
		await whenFlushed();
		expect(texts(c)).toEqual(['a', 'x', 'b']);
		rows.set([x]);
		await whenFlushed();
		expect(texts(c)).toEqual(['x']);
	});

	it('runs the row function once per row, and updates a bound signal in place', async () => {
		const c = box();
		const a = row('a');
		const { rows, source } = rowSource([a]);
		let runs = 0;
		render(t`<ul>${map(source, r => (runs++, t`<li>${r.name}</li>`))}</ul>`, c);
		const li = c.querySelector('li')!;
		a.name.set('A');
		await whenFlushed();
		expect(li.textContent).toBe('A');
		rows.set([a, row('b')]);
		await whenFlushed();
		expect(runs).toBe(2);
		expect(c.querySelector('li')).toBe(li);
	});

	it('re-renders only one row when its function reads a signal directly', async () => {
		const c = box();
		const [a, b] = [row('a'), row('b')];
		const { source } = rowSource([a, b]);
		const runs = new Map<Row, number>();
		render(
			t`<ul>${map(source, r => {
				runs.set(r, (runs.get(r) ?? 0) + 1);
				return t`<li>${r.name.get()}</li>`;
			})}</ul>`,
			c,
		);
		a.name.set('A');
		await whenFlushed();
		expect(texts(c)).toEqual(['A', 'b']);
		expect(runs.get(a)).toBe(2);
		expect(runs.get(b)).toBe(1);
	});

	it('reads an outside signal in a row and follows it', async () => {
		const c = box();
		const theme = state('light');
		const { source } = rowSource([row('a')]);
		render(t`<ul>${map(source, r => t`<li>${r.name}${theme.get()}</li>`)}</ul>`, c);
		expect(texts(c)).toEqual(['alight']);
		theme.set('dark');
		await whenFlushed();
		expect(texts(c)).toEqual(['adark']);
	});

	it('stops a row\'s effect when the row is removed', async () => {
		const c = box();
		const a = row('a');
		const { rows, source } = rowSource([a]);
		let runs = 0;
		render(t`<ul>${map(source, r => (runs++, t`<li>${r.name.get()}</li>`))}</ul>`, c);
		rows.set([]);
		await whenFlushed();
		a.name.set('x');
		await whenFlushed();
		expect(runs).toBe(1);
		expect(texts(c)).toEqual([]);
	});

	it('renders empty and switches back', async () => {
		const c = box();
		const a = row('a');
		const { rows, source } = rowSource([]);
		render(t`<ul>${map(source, r => t`<li>${r.name}</li>`, { empty: () => t`<li>none</li>` })}</ul>`, c);
		expect(texts(c)).toEqual(['none']);
		rows.set([a]);
		await whenFlushed();
		expect(texts(c)).toEqual(['a']);
		rows.set([]);
		await whenFlushed();
		expect(texts(c)).toEqual(['none']);
	});

	it('does not re-run the host template for a structure change', async () => {
		const c = box();
		const { rows, source } = rowSource([row('a')]);
		let hostRuns = 0;
		const stop = effect(() => {
			hostRuns++;
			render(t`<ul>${map(source, r => t`<li>${r.name}</li>`)}</ul>`, c);
		});
		rows.set([...rows.peek(), row('b')]);
		await whenFlushed();
		expect(texts(c)).toEqual(['a', 'b']);
		expect(hostRuns).toBe(1);
		stop();
	});

	it('copies the array the source returns, so an in-place edit is seen next time', async () => {
		const c = box();
		const a = row('a');
		const shared: Row[] = [a];
		const bump = state(0);
		const source: RowSource<Row> = { [ROWS]: () => (bump.get(), shared) };
		render(t`<ul>${map(source, r => t`<li>${r.name}</li>`)}</ul>`, c);
		shared.push(row('b'));
		bump.set(1);
		await whenFlushed();
		expect(texts(c)).toEqual(['a', 'b']);
		shared.splice(0, 1);
		bump.set(2);
		await whenFlushed();
		expect(texts(c)).toEqual(['b']);
	});

	it('uses a fresh row function after the host re-renders', async () => {
		const c = box();
		const { source } = rowSource([row('a')]);
		const mark = state('x');
		const stop = effect(() => {
			const m = mark.get();
			render(t`<ul>${map(source, r => t`<li>${r.name}${m}</li>`)}</ul>`, c);
		});
		mark.set('y');
		await whenFlushed();
		expect(texts(c)).toEqual(['ay']);
		stop();
	});

	it('throws when a row object appears twice', () => {
		const a = row('a');
		const { source } = rowSource([a, a]);
		expect(() => render(t`<ul>${map(source, r => t`<li>${r.name}</li>`)}</ul>`, box())).toThrow(/twice|map/);
	});
});

describe('rows()', () => {
	it('keys a derived list by object, so a filter keeps each kept row\'s DOM', async () => {
		const c = box();
		const [a, b, x] = [row('a'), row('b'), row('x')];
		const all = rowSource([a, b, x]);
		const hideB = state(false);
		const visible = rows(computed(() => all.source[ROWS]().filter(r => !(hideB.get() && r === b))));
		render(t`<ul>${map(visible, r => t`<li>${r.name}</li>`)}</ul>`, c);
		const [liA, , liX] = [...c.querySelectorAll('li')];
		hideB.set(true);
		await whenFlushed();
		expect(texts(c)).toEqual(['a', 'x']);
		expect([...c.querySelectorAll('li')]).toEqual([liA, liX]);
	});

	it('stops following the signals of a removed row', async () => {
		const c = box();
		const [a, b] = [row('a'), row('b')];
		const { rows: list, source } = rowSource([a, b]);
		const sinks = (sig: object) => Signal.subtle.introspectSinks(sig as Signal.State<unknown>).length;
		render(t`<ul>${map(source, r => t`<li>${r.name}</li>`)}</ul>`, c);
		expect([sinks(a.name), sinks(b.name)]).toEqual([1, 1]);
		list.set([b]);
		await whenFlushed();
		expect([sinks(a.name), sinks(b.name)]).toEqual([0, 1]);
	});
});

/** A source that reports its edits by hand: `edit()` applies them to the list and queues the matching ops. */
const changeSource = (initial: Row[]) => {
	const list = state<Row[]>(initial, { equals: () => false });
	let pending: RowOp<Row>[] = [];
	let stale = false;
	const readers = { made: 0, released: 0 };
	const source: RowSource<Row> = {
		[ROWS]: () => list.get(),
		[CHANGES]: () => {
			readers.made++;
			return {
				read: () => {
					list.get();
					const ops = stale ? null : pending;
					pending = [];
					stale = false;
					return ops;
				},
				release: () => void readers.released++,
			};
		},
	};
	const edit = (apply: (l: Row[]) => void, ops: RowOp<Row>[]) => {
		const l = list.peek();
		apply(l);
		pending.push(...ops);
		list.set(l);
	};
	return { source, edit, list, readers, makeStale: () => (stale = true) };
};

describe('map() over a source that reports its edits', () => {
	it('applies insert, remove and move without touching other rows', async () => {
		const c = box();
		const [a, b, x, y] = [row('a'), row('b'), row('x'), row('y')];
		const s = changeSource([a, b]);
		let runs = 0;
		render(t`<ul>${map(s.source, r => (runs++, t`<li>${r.name}</li>`))}</ul>`, c);
		const [liA, liB] = [...c.querySelectorAll('li')];

		s.edit(l => l.splice(1, 0, x, y), [{ type: RowOpType.Insert, index: 1, items: [x, y] }]);
		await whenFlushed();
		expect(texts(c)).toEqual(['a', 'x', 'y', 'b']);
		expect(runs).toBe(4);

		s.edit(l => l.splice(1, 1), [{ type: RowOpType.Remove, index: 1, items: [x] }]);
		await whenFlushed();
		expect(texts(c)).toEqual(['a', 'y', 'b']);

		s.edit(l => l.push(...l.splice(0, 1)), [{ type: RowOpType.Move, from: 0, to: 2 }]);
		await whenFlushed();
		expect(texts(c)).toEqual(['y', 'b', 'a']);
		const lis = [...c.querySelectorAll('li')];
		expect(lis[1]).toBe(liB);
		expect(lis[2]).toBe(liA);
		expect(runs).toBe(4);
	});

	it('moves a block of rows in one op', async () => {
		const c = box();
		const rs = ['a', 'b', 'c', 'd'].map(row);
		const s = changeSource(rs);
		render(t`<ul>${map(s.source, r => t`<li>${r.name}</li>`)}</ul>`, c);
		s.edit(l => l.splice(2, 0, ...l.splice(0, 2)), [{ type: RowOpType.Move, from: 0, to: 2, count: 2 }]);
		await whenFlushed();
		expect(texts(c)).toEqual(['c', 'd', 'a', 'b']);
	});

	it('does not re-run the host template', async () => {
		const c = box();
		const s = changeSource([row('a')]);
		let hostRuns = 0;
		const stop = effect(() => {
			hostRuns++;
			render(t`<ul>${map(s.source, r => t`<li>${r.name}</li>`)}</ul>`, c);
		});
		const b = row('b');
		s.edit(l => l.push(b), [{ type: RowOpType.Insert, index: 1, items: [b] }]);
		await whenFlushed();
		expect(texts(c)).toEqual(['a', 'b']);
		expect(hostRuns).toBe(1);
		stop();
	});

	it('stops a removed row\'s effect', async () => {
		const c = box();
		const [a, b] = [row('a'), row('b')];
		const s = changeSource([a, b]);
		const sinks = (sig: object) => Signal.subtle.introspectSinks(sig as Signal.State<unknown>).length;
		render(t`<ul>${map(s.source, r => t`<li>${r.name.get()}</li>`)}</ul>`, c);
		const before = sinks(a.name);
		s.edit(l => l.splice(0, 1), [{ type: RowOpType.Remove, index: 0, items: [a] }]);
		await whenFlushed();
		expect(before).toBeGreaterThan(0);
		expect(sinks(a.name)).toBe(0);
		expect(sinks(b.name)).toBeGreaterThan(0);
	});

	it('shows and hides the empty row', async () => {
		const c = box();
		const a = row('a');
		const s = changeSource([a]);
		render(t`<ul>${map(s.source, r => t`<li>${r.name}</li>`, { empty: () => t`<li>none</li>` })}</ul>`, c);
		s.edit(l => l.splice(0, 1), [{ type: RowOpType.Remove, index: 0, items: [a] }]);
		await whenFlushed();
		expect(texts(c)).toEqual(['none']);
		const b = row('b');
		s.edit(l => l.push(b), [{ type: RowOpType.Insert, index: 0, items: [b] }]);
		await whenFlushed();
		expect(texts(c)).toEqual(['b']);
	});

	it('diffs the whole list when the reader cannot replay', async () => {
		const c = box();
		const [a, b, x] = [row('a'), row('b'), row('x')];
		const s = changeSource([a, b]);
		render(t`<ul>${map(s.source, r => t`<li>${r.name}</li>`)}</ul>`, c);
		const [liA] = [...c.querySelectorAll('li')];
		s.makeStale();
		s.edit(l => l.splice(0, l.length, a, x, b), []);
		await whenFlushed();
		expect(texts(c)).toEqual(['a', 'x', 'b']);
		expect(c.querySelector('li')).toBe(liA);
	});

	it('takes one reader, and releases it when the list is disposed', async () => {
		const c = box();
		const s = changeSource([row('a')]);
		const handle = render(t`<ul>${map(s.source, r => t`<li>${r.name}</li>`)}</ul>`, c);
		const b = row('b');
		s.edit(l => l.push(b), [{ type: RowOpType.Insert, index: 1, items: [b] }]);
		await whenFlushed();
		expect(s.readers.made).toBe(1);
		expect(s.readers.released).toBe(0);
		handle.dispose();
		expect(s.readers.released).toBe(1);
	});

	it('uses no reader for a source without CHANGES', async () => {
		const c = box();
		const a = row('a');
		const { rows: list, source } = rowSource([a]);
		render(t`<ul>${map(source, r => t`<li>${r.name}</li>`)}</ul>`, c);
		list.set([a, row('b')]);
		await whenFlushed();
		expect(texts(c)).toEqual(['a', 'b']);
		expect(CHANGES in source).toBe(false);
	});
});