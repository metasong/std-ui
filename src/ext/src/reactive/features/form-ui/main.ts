// Form UI state for tree nodes, kept separate from the state core like `check` / `changes`:
// `formUi(store(...))` (or `store(...).with(formUi)`) adds `touched`, `readonly` and `disabled` to
// every node under `node.formUi`, including members added later. The state only *holds* them;
// `formBind` (see `../../../element/template/directives/form-bind`) shows them on the element.
//
// `readonly` / `disabled` cascade: a node is effectively readonly / disabled when it or any
// ancestor is (`readonly()` / `disabled()`; set one with `.own.set()`). `touched()` goes the other
// way: it is true when the node or any descendant is touched (`touched.own` is the node's own flag,
// `touchAll()` marks a whole subtree, e.g. on submit).

import { computed, state, type ReadableSignal } from '@std-ui/core';
import { childEntries, extendTree } from '../../store/node.js';
import type { Flag, FormUi, FormUiMixin, WithFormUi } from './interface.js';

declare module '../tree-feature.js' {
	interface TreeFeatures<T> {
		formUi: FormUiMixin;
	}
}

// Parent links, for the cascade. A node adopted into several trees has several parents, and is
// effectively readonly / disabled when any of them is. Filled when a node is extended (for its
// current members) and rebuilt from the roots when a node with no known parent is read (members
// added later); the rebuild also drops links to members that have since been removed.
let parents = new WeakMap<object, Set<object>>();
const roots: WeakRef<object>[] = [];

function link(node: object): void {
	for (const [, child] of childEntries(node)) {
		if (typeof child !== 'object' && typeof child !== 'function') continue;
		if (child === null) continue;
		let set = parents.get(child as object);
		if (!set) parents.set(child as object, (set = new Set()));
		set.add(node);
		link(child as object);
	}
}

function parentsOf(node: object): readonly { formUi: FormUi }[] {
	let found = parents.get(node);
	if (!found && !roots.some((r) => r.deref() === node)) {
		parents = new WeakMap();
		for (const root of roots) {
			const target = root.deref();
			if (target) link(target);
		}
		found = parents.get(node);
	}
	return found ? ([...found] as unknown as readonly { formUi: FormUi }[]) : [];
}
function eachChild(node: object, fn: (ui: FormUi) => void): void {
	for (const [, child] of childEntries(node)) {
		const ui = (child as { formUi?: FormUi } | undefined)?.formUi;
		if (ui) fn(ui);
	}
}

/**
 * Adds form UI state to a store: `formUi(store({ name: '' })).name.formUi.touched()`, or
 * chained: `store(...).with(check).with(formUi)`. Returns the same tree (not a copy). Members
 * added later get `formUi` too. Safe to apply twice.
 */
export function formUi<S extends ReadableSignal>(node: S): WithFormUi<S> {
	if (!roots.some((r) => r.deref() === node)) roots.push(new WeakRef(node));
	extendTree(node, attach);
	link(node);
	return node as unknown as WithFormUi<S>;
}

function attach(node: object): void {
	const n = node as ReadableSignal & { shallow?: () => unknown };
	const flag = (resolve: (own: boolean) => boolean): Flag => {
		const own = state(false);
		return Object.assign(computed(() => resolve(own.get())), { own });
	};
	// readonly / disabled: own OR any ancestor.
	const fromAncestors = (pick: (ui: FormUi) => Flag) => (own: boolean) =>
		own || parentsOf(n).some((p) => pick(p.formUi).get());
	const readonly = flag(fromAncestors((ui) => ui.readonly));
	const disabled = flag(fromAncestors((ui) => ui.disabled));
	// touched: own OR any descendant.
	const touched = flag((own) => {
		if (own) return true;
		n.shallow?.(); // tracked: which members exist
		let any = false;
		eachChild(n, (ui) => {
			if (!any && ui.touched.get()) any = true;
		});
		return any;
	});
	const ui: FormUi = {
		touched,
		readonly,
		disabled,
		touch: () => touched.own.set(true),
		untouch: () => touched.own.set(false),
		touchAll() {
			touched.own.set(true);
			eachChild(n, (c) => c.touchAll());
		},
		untouchAll() {
			touched.own.set(false);
			eachChild(n, (c) => c.untouchAll());
		},
	};
	Object.defineProperty(n, 'formUi', { value: ui });
}
