// Observable record: `stateObject()` is the signal-tree version of a plain object, mirroring
// `../array`. Each property is its own member node (built by the supplied `makeMember`), and which
// members exist is tracked by one signal. Consequently:
//   - `obj.get(options)` returns the plain value; the options (`DepthOptions`) choose what it tracks:
//   - `obj.get()` re-runs only when `set()` replaces the member record (new key, clear);
//   - `obj.get({ structure: true })` also re-runs when members are added (`set()` with a new key) or `delete`d;
//   - `obj.get({ depth: 1 })` also re-runs on a leaf member's value change; `{ depth: 'all' }` on any member's, recursively;
//   - `obj.key` is the member node itself (untracked access), e.g. `obj.user.label.set('x')`.

import { DEV } from '../../../dev/flag.js';
import { warnOnce } from '../../../element/template/custom-attributes/event/event-modifiers.js';
import { computed, markSignal, state, type Computed, type DepthAware, type DepthOptions, type State } from '@std-ui/core';
import {
	addWith,
	assertAcyclic,
	assertNotNode,
	depthRead,
	inheritExtensions,
	markTreeNode,
	readValue,
	type Extendable,
	type ItemNode,
} from '../node.js';

type Members = Record<string, ItemNode<unknown>>;

export interface StateObject<T, M = Members, P = Partial<T>> extends Extendable, DepthAware<T> {
	/**
	 * Reads the plain value and tracks what `options` ask for (see `DepthOptions`; the value is the same at every depth):
	 * - none (`get()`): replacement of the member record only, as a plain `state(value)` does: a `set()` that adds a key
	 *   or clears / restores the object. It misses a `delete`;
	 * - `{ structure: true }`: also which members exist (a key added or deleted, the object cleared);
	 * - `{ depth: 1 }`: also the value of each leaf member, since replacing a leaf is replacing the item. A member that
	 *   is itself an object or array is not tracked inside, unless `structure` also asks for which members it has;
	 * - `{ depth: n }`: also descends `n - 1` levels into container members; `{ depth: 'all' }` is every level.
	 */
	get(options?: DepthOptions): T;
	/** Deep-untracked snapshot. */
	peek(): T;
	/**
	 * Patches in place: existing members get `.set(value)` (recursing into containers), unknown keys
	 * become new members, omitted keys are untouched. `set(undefined | null)` clears the object so
	 * it reads as that value; members are kept so a later object `set()` restores it.
	 */
	set(partial: P): void;
	update(fn: (prev: T) => P): T;
	/** Removes the member `key`; returns whether anything was removed. */
	delete(key: string): boolean;
	/**
	 * The member node for `key`, tracked, or `undefined` while there is none (also while the object is cleared). It
	 * re-runs only when that key appears, is deleted, or the object is replaced or cleared, not for other keys, and not
	 * for a value change inside the member: read the node for that. Unlike `obj.key` it is safe for a key that may not
	 * exist yet or whose name collides with the API (`at`, `get`, ...). Like `list.at(i)` for an array.
	 */
	at(key: string): M[keyof M] | undefined;
	/**
	 * Members only, with no API names: `obj._.check` is the member `check` even though `obj.check`
	 * is the validation API (once `check()` has been applied). Untracked, like `obj.key`. A member named `_` is `obj._._`.
	 */
	readonly _: M;
}

// Names reserved on the node: members share its property namespace (`obj.member`), and both
// `obj.api()` and `obj.member.api()` use the same property access, so API names must win over keys.
// `check` is reserved even though `check()` is a separate feature, so adding it never shadows a member.
const BASE_API = ['get', 'set', 'update', 'peek', 'delete', 'with', 'pipe', 'check', 'changes', '_'];
export const OBJECT_API = new Set([...BASE_API, 'at']);
/** The names a `rawObject` reserves: it has no `at()`, since its members are bare values, not nodes. */
export const RAW_OBJECT_API = new Set(BASE_API);
const hasOwn = (o: object, key: PropertyKey): boolean => Object.prototype.hasOwnProperty.call(o, key);
/** DEV: reading obj.name gave the API although a member has that name; say so once, and how to reach the member. */
function warnShadowed(key: string, members: Members): void {
	if (DEV && hasOwn(members, key)) {
		warnOnce(`store: the member '${key}' is shadowed by the API of the same name; read it as obj._.${key} or obj.at('${key}'), or rename it`);
	}
}

export function stateObject<T, M = Members, P = Partial<T>>(
	initial: Record<string, unknown>,
	makeMember: (value: unknown) => ItemNode<unknown>,
): StateObject<T, M, P> {
	const start: Members = {};
	for (const key of Object.keys(initial)) start[key] = makeMember(initial[key]);
	const members: State<Members> = state(start, { equals: () => false });
	/** Which empty value the object reads as after `set(undefined | null)`, or `false` when intact. */
	let empty: false | { value: undefined | null } = false;

	const build = (m: Members, read: (n: ItemNode<unknown>) => unknown): T => {
		if (empty) return empty.value as T;
		const out: Record<string, unknown> = {};
		for (const key of Object.keys(m)) out[key] = read(m[key]);
		return out as T;
	};

	const deep = computed(() => build(members.get(), readValue));
	// `delete` edits the record in place and only `set()` swaps in a new one, so with `Object.is`
	// cutoff `record` notifies on replacement only. `record` is also the node itself (`self`): a real
	// `Computed`, so `watchSignal()` can watch it directly (through `markSignal(proxy, self)`).
	const record = computed(() => members.get());
	const recordGet = record.get; // the polyfill's own `get`, before the override below
	// Every read returns the same plain value; they differ only in what they subscribe to.
	const self = record as unknown as StateObject<T, M, P>;
	self.get = depthRead(() => void recordGet.call(record), deep, () => members.get(), build);
	self.peek = () => build(members.peek(), (n) => n.peek());
	// Only a membership change (new key, clear, restore) swaps in a new record; patching existing
	// members just notifies those members, so untouched siblings keep their deep value identity.
	self.set = (partial) => {
		const prev = members.peek();
		let next: Members | undefined;
		if (partial === undefined || partial === null) {
			if (empty && empty.value === partial) return;
			empty = { value: partial as undefined | null };
			next = { ...prev };
		} else {
			const entries = Object.entries(partial as object);
			// Validate first so a rejected value leaves the object untouched.
			for (const [key, value] of entries) if (hasOwn(prev, key)) assertNotNode(value);
			if (empty) {
				empty = false;
				next = { ...prev };
			}
			for (const [key, value] of entries) {
				if (hasOwn(prev, key)) {
					prev[key].set(value);
				} else {
					// A new member is built like at construction; a node inside `value` is adopted.
					const member = makeMember(value);
					assertAcyclic(proxy, member);
					inheritExtensions(proxy, member);
					(next ??= { ...prev })[key] = member;
				}
			}
		}
		if (next) members.set(next);
	};
	self.update = (fn) => {
		self.set(fn(self.peek()));
		return self.peek();
	};
	self.delete = (key) => {
		const m = members.peek();
		if (!hasOwn(m, key)) return false;
		delete m[key];
		members.set(m);
		return true;
	};

	// One cached computed per requested key: dependents re-run only when the node under that key changes (`Object.is`),
	// not on every membership edit. `members` is edited in place and notifies each time, which re-checks every cached key
	// cheaply and cuts off at the computed.
	const atCache = new Map<string, Computed<ItemNode<unknown> | undefined>>();
	self.at = (key) => {
		let c = atCache.get(key);
		if (!c) {
			c = computed(() => {
				const m = members.get();
				return !empty && hasOwn(m, key) ? m[key] : undefined;
			});
			atCache.set(key, c);
		}
		return c.get() as M[keyof M] | undefined;
	};

	addWith(self);
	markTreeNode(self);
	markSignal(self, record); // the proxy reads this brand through to `self`; the raw computed is what a Watcher takes

	// Escape hatch for members whose names collide with the API: a members-only view (`obj._.key`).
	const membersOnly = new Proxy({} as object, {
		get: (_, key) => (typeof key === 'string' && hasOwn(members.peek(), key) ? members.peek()[key] : undefined),
		has: (_, key) => typeof key === 'string' && hasOwn(members.peek(), key),
		ownKeys: () => Object.keys(members.peek()),
		getOwnPropertyDescriptor: (_, key) =>
			typeof key === 'string' && hasOwn(members.peek(), key)
				? { value: members.peek()[key], enumerable: true, configurable: true }
				: undefined,
	});
	Object.defineProperty(self, '_', { value: membersOnly });

	// Member access by property name (untracked), e.g. `obj.user`. API names win over members.
	const isMember = (key: string | symbol): key is string =>
		typeof key === 'string' && !OBJECT_API.has(key) && hasOwn(members.peek(), key);

	const proxy: StateObject<T, M, P> = new Proxy(self, {
		get: (target, key, receiver) => {
			if (isMember(key)) return members.peek()[key];
			if (DEV && typeof key === 'string' && OBJECT_API.has(key)) warnShadowed(key, members.peek());
			return Reflect.get(target, key, receiver);
		},
		has: (target, key) => isMember(key) || Reflect.has(target, key),
		// Not a `Computed` to `instanceof`: the proxy fails the polyfill's brand check, so it must not look like one.
		getPrototypeOf: () => Object.prototype,
	});
	return proxy;
}



