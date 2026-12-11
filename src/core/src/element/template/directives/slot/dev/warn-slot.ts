import { isSnapshotted } from '../../../../decorators/query-slotted/slot-content.js';

/** DEV only: `slot()` is the light-DOM mechanism; in a shadow-DOM component the native `<slot>` must be used. */
export function assertSlotDirectiveInLightDom(host: unknown): void {
	if (!(host instanceof Element)) return;
	const root = (host as { renderRoot?: Node }).renderRoot ?? host.shadowRoot;
	if (root instanceof ShadowRoot) {
		throw new Error(
			`std-ui slot(): <${host.tagName.toLowerCase()}> renders into a shadow root. slot() is for light DOM; ` +
			`use a native <slot> in the template instead.`,
		);
	}
}

/** DEV only: the host's children were never captured, so they are already gone (the first render replaced them). */
export function assertSlotHostCaptured(host: unknown): void {
	if (!(host instanceof Element) || isSnapshotted(host)) return;
	const tag = host.tagName.toLowerCase();
	throw new Error(
		`std-ui slot(): <${tag}> uses slot() but its children were not captured. Add @slotted() to the class ` +
		`(or slotted()(Class) before defineElement()).`,
	);
}
