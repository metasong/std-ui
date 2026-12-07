// An object whose members are bare values, built by `store(record, { depth: 0, structure: true })`: no node per
// member, so `obj.key` is the value itself and any edit notifies the object.

import { computed, markSignal, state, type DepthAware, type DepthOptions, type State } from '@std-ui/core';
import { addWith, assertNotNode, depthRead, markTreeNode, RAW, type Extendable } from '../node.js';
import { RAW_OBJECT_API as OBJECT_API } from './main.js';

export type RawObject<T> = Extendable &
	DepthAware<T> & {
		/** A copy of the record. No options: tracks `set()` only. Any `structure` / `depth` read also tracks `delete()`. */
		get(options?: DepthOptions): T;
		peek(): T;
		/** Patches the given keys (new ones are added); replaces the object for a `get()` read. */
		set(partial: Partial<T>): void;
		update(fn: (value: T) => Partial<T>): T;
		delete(key: keyof T & string): boolean;
	} & { readonly [K in keyof T]: T[K] };

const hasOwn = (o: object, key: PropertyKey): boolean => Object.prototype.hasOwnProperty.call(o, key);

export function rawObject<T extends object>(initial: T): RawObject<T> {
	Object.values(initial).forEach(assertNotNode);
	type Record_ = Record<string, unknown>;
	// `delete` edits in place, `set()` swaps in a new record: with `Object.is` cutoff `instance` notifies on `set()` only.
	const record: State<Record_> = state({ ...initial } as Record_, { equals: () => false });
	const snapshot = computed(() => ({ ...record.get() }) as T);
	const instance = computed(() => record.get());
	const instanceGet = instance.get; // the polyfill's own `get`, before the override below
	const self = instance as unknown as RawObject<T>;
	self.get = depthRead(() => void instanceGet.call(instance), snapshot, () => record.get(), (m) => ({ ...m }) as T);
	self.peek = () => ({ ...record.peek() }) as T;
	self.set = (partial) => {
		const entries = Object.entries(partial as object);
		entries.forEach(([, value]) => assertNotNode(value));
		record.set({ ...record.peek(), ...Object.fromEntries(entries) });
	};
	self.update = (fn) => {
		self.set(fn(self.peek()));
		return self.peek();
	};
	self.delete = (key) => {
		const m = record.peek();
		if (!hasOwn(m, key)) return false;
		delete m[key];
		record.set(m);
		return true;
	};

	addWith(self);
	markTreeNode(self);
	(self as { [RAW]?: true })[RAW] = true;
	markSignal(self, instance); // the proxy reads this brand through to `self`; the raw computed is what a Watcher takes

	const isMember = (key: string | symbol): key is string =>
		typeof key === 'string' && !OBJECT_API.has(key) && hasOwn(record.peek(), key);
	return new Proxy(self, {
		get: (target, key, receiver) => (isMember(key) ? record.peek()[key] : Reflect.get(target, key, receiver)),
		has: (target, key) => isMember(key) || Reflect.has(target, key),
		// Not a `Computed` to `instanceof`: the proxy fails the polyfill's brand check, so it must not look like one.
		getPrototypeOf: () => Object.prototype,
	});
}
