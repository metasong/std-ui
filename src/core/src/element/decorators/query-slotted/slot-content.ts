import { DEV } from '../../../dev/flag.js';
import type { UIElementHooks } from '../../ui-element-hooks.js';
import { warnLateSlotChildren } from './dev/warn-late-slot.js';

// Light-DOM slot content store (internal: used by `slot()`, `@slotted()` and `@querySlotted`). A
// light-DOM component renders into its own host, so the children a parent wrote inside it
// (`<my-card><h1 slot="title">..</h1>body</my-card>`) share a container with the component's
// rendered output. `snapshotLightChildren()` records those children (no DOM mutation) just before the
// first render - only for classes that opt in with `@slotted()` or `@querySlotted`; `slot()` later
// groups them by `slot` attribute and moves them into place.

const snapshots = new WeakMap<Element, Node[]>();
const grouped = new WeakMap<Element, Map<string, Node[]>>();

/** Called once, before a light-DOM host's first render. The first snapshot wins, so reconnects never re-capture rendered output. */
export function snapshotLightChildren(host: Element): void {
	if (!snapshots.has(host)) snapshots.set(host, Array.from(host.childNodes));
}

/** Whether `host`'s children were captured (even if it had none), i.e. its class opted in to slots. */
export function isSnapshotted(host: Element): boolean {
	return snapshots.has(host);
}

/** Nodes the parent assigned to slot `name` (`''` = default slot). Empty if none / not captured. */
export function getSlotContent(host: Element, name = ''): readonly Node[] {
	if (DEV && name) {
		const known = snapshots.get(host);
		if (Array.from(host.children).some(el => el.getAttribute('slot') === name && !known?.includes(el))) {
			warnLateSlotChildren(host, name);
		}
	}
	let map = grouped.get(host);
	if (!map) {
		map = new Map();
		for (const node of snapshots.get(host) ?? []) {
			const key = node instanceof Element ? (node.getAttribute('slot') ?? '') : '';
			let list = map.get(key);
			if (!list) map.set(key, (list = []));
			list.push(node);
		}
		grouped.set(host, map);
	}
	return map.get(name) ?? [];
}

/** Class hook added by `@slotted()` and `@querySlotted`: snapshots a light-DOM host's children on connect (before its first render). */
export const slotSnapshotHooks: UIElementHooks = {
	beforeConnect(el) {
		// `renderRoot`, not `shadowRoot`: on the first connect the shadow root is not created yet.
		if (el.renderRoot === el) snapshotLightChildren(el);
	},
};
