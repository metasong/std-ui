// Validation layer for tree nodes, kept separate from the state core: a plain `store()` has no
// `check`; `check(store(...))` adds it to the node and every descendant (including members added
// later) and returns the same tree typed with `check` on each node. Nothing is built until a
// node's `check` is first read: it is a lazy getter, so nodes nobody validates cost nothing.

import { computed, state, type ReadableSignal, type State } from '@std-ui/core';
import { childEntries, extendTree, isTreeNode, readValue, type ItemNode } from '../../store/node.js';
import { sameErrors, toValidationError, type PathError, type ValidationError } from '../../validation/errors.js';
import type { CheckTracking, Validator, WithCheck } from './interface.js';

export type { PathError, ValidationError };

/**
 * Adds validation to a store: `check(store({ name: '' })).name.check.validators.set([...])`.
 * Returns the same tree (not a copy), typed with `check` on every node. Members added later
 * (`push`, new keys) get `check` too. Safe to apply twice.
 */
export function check<S extends ReadableSignal>(node: S): WithCheck<S> {
	extendTree(node, attach);
	return node as unknown as WithCheck<S>;
}

const isArrayNode = (n: object): boolean =>
	typeof (n as { at?: unknown }).at === 'function' && typeof (n as { push?: unknown }).push === 'function';
const isObjectNode = (n: object): boolean => !isArrayNode(n) && !!(n as { _?: object })._;

/** Rules a node inherits from its parent: the parent's `eachValidators`, then its `fields` entry for this node's key. */
function inheritedRules(parent: object, node: object): readonly Validator<any>[] {
	const st = (parent as { [STATE]: CheckState })[STATE];
	const out: Validator<any>[] = [...(st.eachRules?.get() ?? [])];
	const fields = st.fieldRules?.get();
	if (fields) {
		// Tracked: which members exist. Throws when a member's source failed; that member reports it itself.
		try { (parent as { deep?: (levels: number) => unknown }).deep?.(0); } catch { /* keep going */ }
		for (const [key, child] of childEntries(parent)) if (child === node && fields[key]) out.push(...fields[key]);
	}
	return out;
}

/**
 * The members of a source's `sig.check` that `check()` merges in (see `SourceCheck` in `to-signal/status.ts`).
 * This is the whole contract for a custom source: `valid` is not needed, `check` derives its own.
 */
interface SourceCheckLike {
	errors: { get(): ValidationError[] };
	pending: { get(): boolean };
}

/**
 * A `toSignal` / `toStore` leaf already carries a partial `check`; recognise it by shape. Object and array nodes
 * are skipped: their members are readable as properties, so a member called `check` could look like one.
 */
function sourceCheckOf(n: object): SourceCheckLike | undefined {
	if ((n as { [STATE]?: CheckState })[STATE] || isArrayNode(n) || isObjectNode(n)) return undefined;
	const c = (n as { check?: Partial<SourceCheckLike> }).check;
	return typeof c?.errors?.get === 'function' && typeof c.pending?.get === 'function' ? (c as SourceCheckLike) : undefined;
}

/** The `check()` extension: lazily gives one node its `check`. */
function attach(node: object, parent?: object): void {
	const n = node as ReadableSignal & { deep?: (levels: number) => unknown };
	// Read before `attachCheck` defines the real `check`, which would hide it (and a built `check` is not a source).
	const source = sourceCheckOf(n);
	// Reading a failed source's value throws, so report its `errors` instead.
	const failure = (): ValidationError | undefined => source?.errors.get()[0];
	const sourcePending = (): boolean => !!source?.pending.get();
	attachCheck(
		n,
		() => readValue(n),
		() => {
			if (failure()) return []; // `deep(0)` reads the value, which throws
			// Tracked: which members exist. A member with a failed source makes it throw; its members are still listed.
			try { n.deep?.(0); } catch { /* reported by that member's own check */ }
			return childEntries(n) as Entries;
		},
		// Duck-typed link to the form UI feature (when present): disabled nodes are not validated.
		() => !!(n as { formUi?: { disabled: { get(): boolean } } }).formUi?.disabled.get(),
		{
			failure,
			sourcePending,
			hasSource: !!source,
			// Members also run their container's `eachValidators` (and, for objects, its `fields`).
			inherited: parent && (isArrayNode(parent) || isObjectNode(parent)) ? () => inheritedRules(parent, n) : undefined,
			kind: isArrayNode(n) ? 'array' : isObjectNode(n) ? 'object' : undefined,
		},
	);
}

/** What `attachCheck` needs to know about a node's place in the tree. */
interface AttachExtra<T> {
	inherited?: () => readonly Validator<T>[];
	failure?: () => ValidationError | undefined;
	sourcePending?: () => boolean;
	hasSource?: boolean;
	/** Container nodes own an `eachValidators` signal (objects also `fields`). */
	kind?: 'array' | 'object';
}

/** Extra inputs of `createValidation` that come from the node's place in the tree. */
interface ValidationExtra<T> {
	/** When it returns an error, the node's value is unreadable: report it as the only error and skip validators. */
	failure?: () => ValidationError | undefined;
	/** When it returns true, the node's value is still loading: it counts as pending and validators are not started. */
	sourcePending?: () => boolean;
	/** Tracked rules inherited from the parent container (`eachValidators`, `fields`). */
	inherited?: () => readonly Validator<T>[];
	/** Set on container nodes: exposed as `check.eachValidators`. */
	eachValidators?: State<Validator<any>[]>;
	/** Set on object nodes: backs `check.fields(...)`. */
	fieldRules?: State<Record<string, readonly Validator<any>[]>>;
}

/**
 * Builds the validation members for a node. `read` is the tracked plain value the validators see;
 * `children` lists the node's current child nodes (tracked), for the aggregate `valid`.
 */
export function createValidation<T>(
	read: () => T,
	children: () => readonly (readonly [string | number, ItemNode<unknown>])[] = () => [],
	suppressed?: () => boolean,
	extra: ValidationExtra<T> = {},
): CheckTracking<T> {
	const { inherited, eachValidators, fieldRules, failure, sourcePending } = extra;
	const enabled = state(true);
	const validators = Object.assign(state<Validator<T>[]>([], { equals: () => false }), { enabled });
	// The array's item rules (if this node is an item) run before the node's own.
	const rules = (): readonly Validator<T>[] => [...(inherited?.() ?? []), ...validators.get()];
	// Off when switched off, or (default) when the node's form UI says it is disabled.
	const off = () => !enabled.get() || !!suppressed?.();
	const ownErrors = computed<ValidationError[]>(
		() => {
			if (off()) return [];
			const failed = failure?.();
			if (failed) return [failed];
			// A container reads its members' values, so a failed member source throws here too.
			let value: T;
			try { value = read(); } catch (e) { return [toValidationError(e)]; }
			const out: ValidationError[] = [];
			for (const validate of rules()) {
				const result = validate(value);
				if (!result) continue;
				if (Array.isArray(result)) out.push(...(result as ValidationError[]));
				else out.push(result as ValidationError);
			}
			return out;
		},
		{ equals: sameErrors },
	);
	const pendingOwn = computed(() => {
		if (off() || failure?.()) return false;
		if (sourcePending?.()) return true;
		let value: T;
		try { value = read(); } catch { return false; }
		let any = false;
		// No early exit: every pending() call also (re)starts that validator's request for `value`.
		for (const v of rules()) if (v.pending?.(value)) any = true;
		return any;
	});
	const pending = Object.assign(
		computed(() => {
			if (pendingOwn.get()) return true;
			for (const [, child] of children()) if (childPending(child)) return true;
			return false;
		}),
		{ own: pendingOwn },
	);
	const validOwn = computed(() => ownErrors.get().length === 0 && !pendingOwn.get());
	const valid = Object.assign(
		computed(() => {
			if (!validOwn.get()) return false;
			for (const [, child] of children()) if (!isAllValid(child)) return false;
			return true;
		}),
		{ own: validOwn },
	);
	const allErrors = computed<PathError[]>(() => {
		// Post-order: each child's subtree (deepest first), then this node's own errors.
		const out: PathError[] = [];
		for (const [key, child] of children()) {
			for (const e of errorsOf(child)) out.push({ ...e, path: [key, ...e.path] });
		}
		for (const e of ownErrors.get()) out.push({ ...e, path: [] });
		return out;
	});
	const errors = Object.assign(ownErrors, { all: allErrors });
	return {
		validators,
		errors,
		pending,
		valid,
		...(eachValidators ? { eachValidators } : {}),
		...(fieldRules ? { fields: (spec: Record<string, readonly Validator<any>[]>) => fieldRules.set({ ...spec }) } : {}),
	};
}

type Entries = readonly (readonly [string | number, ItemNode<unknown>])[];

// Per-node record of the lazy `check`: whether it was built yet, and how to list the node's children.
const STATE = Symbol('check-state');
interface CheckState {
	built?: CheckTracking<any>;
	children?: () => Entries;
	make?: () => CheckTracking<any>;
	/** Container nodes: the rules every member inherits (`check.eachValidators`). */
	eachRules?: State<Validator<any>[]>;
	/** Object nodes: rules by member key (`check.fields`). */
	fieldRules?: State<Record<string, readonly Validator<any>[]>>;
	inherited?: () => readonly unknown[];
	/** The node is a `toSignal` / `toStore` source: aggregates must build its `check` to see its loading and failure. */
	hasSource?: boolean;
}
/** Bumped whenever any node builds its `check`, so aggregates that skipped it re-evaluate. */
const builtVersion = state(0);

/**
 * How a parent aggregate sees a child without forcing it to build `check`: its built validation,
 * or (when none was built) the child's own children, which are valid unless one of them built one.
 */
function view(child: ItemNode<unknown>): { check?: CheckTracking<any>; nested: Entries } {
	const slot = (child as { [STATE]?: CheckState })[STATE];
	if (!slot) {
		const own = (child as { check?: CheckTracking<any> }).check; // custom node with its own `check`
		if (own || !isTreeNode(child)) return { check: own, nested: [] };
		return { nested: childEntries(child) as Entries }; // tree node never given `check`: valid unless a descendant has one
	}
	builtVersion.get(); // tracked: a later build must re-run the aggregate
	if (slot.built) return { check: slot.built, nested: [] };
	// An item that inherits array rules must be validated even though nobody read its `check`.
	// (Built here without bumping `builtVersion`: this reads `inherited()`, so it re-runs on its own.)
	// A `toSignal` / `toStore` node is built too: its loading and failure must reach the parent aggregates.
	if (slot.make && (slot.hasSource || slot.inherited?.().length)) return { check: (slot.built = slot.make()), nested: [] };
	return { nested: slot.children?.() ?? [] };
}
function isAllValid(child: ItemNode<unknown>): boolean {
	const v = view(child);
	if (v.check) return v.check.valid.get();
	return v.nested.every(([, c]) => isAllValid(c));
}
function childPending(child: ItemNode<unknown>): boolean {
	const v = view(child);
	if (v.check) return !!v.check.pending?.get();
	return v.nested.some(([, c]) => childPending(c));
}
function errorsOf(child: ItemNode<unknown>): PathError[] {
	const v = view(child);
	if (v.check) return v.check.errors.all.get();
	const out: PathError[] = [];
	for (const [key, c] of v.nested) for (const e of errorsOf(c)) out.push({ ...e, path: [key, ...e.path] });
	return out;
}

/**
 * Defines `node.check` as a lazy getter: the validation members are built on the first read and
 * cached. `read` / `children` are the same arguments as for `createValidation`. Parent aggregates
 * look through unbuilt nodes, so reading a parent's `valid` etc. does not build its descendants.
 */
export function attachCheck<T>(node: object, read: () => T, children?: () => Entries, suppressed?: () => boolean, extra: AttachExtra<T> = {}): void {
	if ((node as { [STATE]?: CheckState })[STATE]) return; // already has `check`
	const slot: CheckState = { children, inherited: extra.inherited, hasSource: extra.hasSource };
	if (extra.kind) slot.eachRules = state<Validator<any>[]>([], { equals: () => false });
	if (extra.kind === 'object') slot.fieldRules = state<Record<string, readonly Validator<any>[]>>({});
	slot.make = () =>
		createValidation(read, children, suppressed, {
			inherited: extra.inherited,
			failure: extra.failure,
			sourcePending: extra.sourcePending,
			eachValidators: slot.eachRules,
			fieldRules: slot.fieldRules,
		});
	(node as { [STATE]?: CheckState })[STATE] = slot; // plain assignment: far cheaper than defineProperty
	Object.defineProperty(node, 'check', {
		get: () => {
			if (!slot.built) {
				slot.built = slot.make!();
				builtVersion.set(builtVersion.peek() + 1);
			}
			return slot.built;
		},
	});
}
