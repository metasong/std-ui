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
/** A signal of strings that also reports its edits (no `[ROWS]`), like a store raw list: `edit()` applies and logs them. */
const loggedList = (initial: string[]) => {
	const list = state<string[]>(initial, { equals: () => false });
	let pending: RowOp<string>[] = [];
	let reset = false;
	const readers = { made: 0, released: 0 };
	const signal = Object.assign(computed(() => list.get()), {
		[CHANGES]: () => {
			readers.made++;
			return {
				read: () => {
					list.get();
					const ops = reset ? null : pending;
					pending = [];
					reset = false;
					return ops;
				},
				release: () => void readers.released++,
			};
		},
	});
	const edit = (apply: (l: string[]) => void, ops: RowOp<string>[] | 'reset') => {
		const l = list.peek();
		apply(l);
		if (ops === 'reset') reset = true;
		else pending.push(...ops);
		list.set(l);
	};
	return { signal, edit, readers };
};

describe('map() over a signal that reports its edits', () => {
	const setup = (initial: string[]) => {
		const c = box();
		const s = loggedList(initial);
		const runs: string[] = [];
		const handle = render(t`<ul>${map(s.signal, (x, i) => (runs.push(`${i}:${x}`), t`<li>${x}</li>`))}</ul>`, c);
		runs.length = 0; // after the first render
		return { c, s, runs, handle };
	};

	it('runs the row only for the pushed slot', async () => {
		const { c, s, runs } = setup(['a', 'b']);
		s.edit(l => l.push('c'), [{ type: RowOpType.Insert, index: 2, items: ['c'] }]);
		await whenFlushed();
		expect(texts(c)).toEqual(['a', 'b', 'c']);
		expect(runs).toEqual(['2:c']);
	});

	it('runs the row from the insert position to the end', async () => {
		const { c, s, runs } = setup(['a', 'b', 'c']);
		s.edit(l => l.splice(1, 0, 'x'), [{ type: RowOpType.Insert, index: 1, items: ['x'] }]);
		await whenFlushed();
		expect(texts(c)).toEqual(['a', 'x', 'b', 'c']);
		expect(runs).toEqual(['1:x', '2:b', '3:c']);
	});

	it('runs the row from the removed position to the end', async () => {
		const { c, s, runs } = setup(['a', 'b', 'c', 'd']);
		s.edit(l => l.splice(1, 1), [{ type: RowOpType.Remove, index: 1, items: ['b'] }]);
		await whenFlushed();
		expect(texts(c)).toEqual(['a', 'c', 'd']);
		expect(runs).toEqual(['1:c', '2:d']);
	});

	it('runs the row for one slot when an item is replaced', async () => {
		const { c, s, runs } = setup(['a', 'b', 'c']);
		s.edit(l => l.splice(1, 1, 'B'), [
			{ type: RowOpType.Remove, index: 1, items: ['b'] },
			{ type: RowOpType.Insert, index: 1, items: ['B'] },
		]);
		await whenFlushed();
		expect(texts(c)).toEqual(['a', 'B', 'c']);
		expect(runs).toEqual(['1:B']);
	});

	it('runs the row for the slots a move crosses', async () => {
		const { c, s, runs } = setup(['a', 'b', 'c', 'd']);
		s.edit(l => l.splice(2, 0, ...l.splice(0, 1)), [{ type: RowOpType.Move, from: 0, to: 2 }]);
		await whenFlushed();
		expect(texts(c)).toEqual(['b', 'c', 'a', 'd']);
		expect(runs).toEqual(['0:b', '1:c', '2:a']);
	});

	it('runs every row after a reset, and keeps the DOM it can', async () => {
		const { c, s, runs } = setup(['a', 'b']);
		const first = c.querySelector('li');
		s.edit(l => l.splice(0, l.length, 'x', 'y'), 'reset');
		await whenFlushed();
		expect(texts(c)).toEqual(['x', 'y']);
		expect(runs).toEqual(['0:x', '1:y']);
		expect(c.querySelector('li')).toBe(first); // slot 0 is patched in place
	});

	it('drops the tail slots when the list shrinks, and renders empty', async () => {
		const c = box();
		const s = loggedList(['a', 'b']);
		render(t`<ul>${map(s.signal, x => t`<li>${x}</li>`, { empty: () => t`<li>none</li>` })}</ul>`, c);
		s.edit(l => l.pop(), [{ type: RowOpType.Remove, index: 1, items: ['b'] }]);
		await whenFlushed();
		expect(texts(c)).toEqual(['a']);
		s.edit(l => l.pop(), [{ type: RowOpType.Remove, index: 0, items: ['a'] }]);
		await whenFlushed();
		expect(texts(c)).toEqual(['none']);
		s.edit(l => l.push('z'), [{ type: RowOpType.Insert, index: 0, items: ['z'] }]);
		await whenFlushed();
		expect(texts(c)).toEqual(['z']);
	});

	it('re-runs only the row that reads a signal, when that signal changes', async () => {
		const c = box();
		const s = loggedList(['a', 'b']);
		const suffix = state('!');
		const runs: string[] = [];
		render(t`<ul>${map(s.signal, (x, i) => (runs.push(x), t`<li>${i === 1 ? x + suffix.get() : x}</li>`))}</ul>`, c);
		runs.length = 0;
		suffix.set('?');
		await whenFlushed();
		expect(texts(c)).toEqual(['a', 'b?']);
		expect(runs).toEqual(['b']);
	});

	it('keeps a row signal live after an edit that rebuilt most rows, and follows it alone after a small edit', async () => {
		const c = box();
		const s = loggedList(['a', 'b', 'c', 'd']);
		const suffix = state('!');
		const runs: string[] = [];
		render(t`<ul>${map(s.signal, x => (runs.push(x), t`<li>${x + suffix.get()}</li>`))}</ul>`, c);
		s.edit(l => l.shift(), [{ type: RowOpType.Remove, index: 0, items: ['a'] }]); // every slot shifts
		await whenFlushed();
		expect(texts(c)).toEqual(['b!', 'c!', 'd!']);
		suffix.set('?');
		await whenFlushed();
		expect(texts(c)).toEqual(['b?', 'c?', 'd?']);
		s.edit(l => l.push('e'), [{ type: RowOpType.Insert, index: 3, items: ['e'] }]);
		await whenFlushed();
		runs.length = 0;
		suffix.set('.');
		await whenFlushed();
		expect(texts(c)).toEqual(['b.', 'c.', 'd.', 'e.']);
		expect(runs.sort()).toEqual(['b', 'c', 'd', 'e']);
	});

	it('runs a row that reads no signal once, however many edits follow', async () => {
		const { c, s, runs } = setup(['a', 'b', 'c', 'd']);
		s.edit(l => l.push('e'), [{ type: RowOpType.Insert, index: 4, items: ['e'] }]);
		s.edit(l => l.push('f'), [{ type: RowOpType.Insert, index: 5, items: ['f'] }]);
		await whenFlushed();
		expect(texts(c)).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
		expect(runs).toEqual(['4:e', '5:f']);
	});

	it('rebuilds every row when the host re-renders, and keeps one reader that it releases', async () => {
		const c = box();
		const s = loggedList(['a', 'b']);
		const mark = state('x');
		let handle: ReturnType<typeof render> | undefined;
		const stop = effect(() => {
			const m = mark.get();
			handle = render(t`<ul>${map(s.signal, v => t`<li>${v + m}</li>`)}</ul>`, c);
		});
		mark.set('y');
		await whenFlushed();
		expect(texts(c)).toEqual(['ay', 'by']);
		expect(s.readers.made).toBe(1);
		handle!.dispose();
		stop();
		expect(s.readers.released).toBe(1);
	});
});
