import type { DirectiveResult } from '../../directive.js';
import type { ReadableSignal } from '../../../../../reactive/signal/index.js';
import { branchDirective } from '../branch/directive.js';
import type { Branch, StructureOptions } from '../types.js';

const switchCaseDirective = branchDirective('switchCase');

/** Selects the `default` case; a symbol so no case name can collide with it. */
const DEFAULT = Symbol('default');

/**
 * One callback per value of `K`. Without `default` every member of `K` must have a case, so a new member is a
 * compile error until handled; with `default` the other cases are optional.
 */
export type SwitchCases<K extends string | number> = Record<K, Branch> | (Partial<Record<K, Branch>> & { default: Branch });

/**
 * Renders the case named by the signal `value`, else `default`, else nothing. Case names are object keys, so the
 * value is matched as `String(value)`; use `match` for other types or for ranges. The slot follows `value` on its
 * own, so `template()` is not re-run. Cache is **on** by default; pass `{ cache: false }` to rebuild a case each
 * time it is selected.
 *
 *   t`${switchCase(this.phase, { loading: () => t`<x-spinner></x-spinner>`, default: () => t`<x-view></x-view>` })}`
 */
export function switchCase<K extends string | number>(value: ReadableSignal<K>, cases: SwitchCases<K>, options?: StructureOptions): DirectiveResult {
	const table = cases as Record<string, Branch | undefined>;
	return switchCaseDirective({
		source: value,
		// `hasOwn`, not `in`: a value of 'toString' must not select Object.prototype.toString.
		key: v => (Object.hasOwn(table, String(v)) ? String(v) : DEFAULT),
		branch: key => (key === DEFAULT ? table.default : table[key as string]),
		cache: options?.cache ?? true,
		name: 'switchCase',
	});
}
