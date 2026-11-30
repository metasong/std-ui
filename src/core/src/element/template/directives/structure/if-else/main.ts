import type { DirectiveResult } from '../../directive.js';
import type { ReadableSignal } from '../../../../../reactive/signal/index.js';
import { branchDirective } from '../branch/directive.js';
import type { Branch, StructureOptions } from '../types.js';

const ifElseDirective = branchDirective('ifElse');

/**
 * Renders `then` when the signal `cond` is truthy, else `otherwise` (or nothing). The slot follows `cond` on its own,
 * so `template()` is not re-run; derive a condition with `computed(() => ...)`. Cache is **off** by default; pass
 * `{ cache: true }` to keep the DOM of the branch that is switched away from.
 *
 *   t`${ifElse(this.loggedIn, () => t`<x-home></x-home>`, () => t`<x-login></x-login>`)}`
 */
export function ifElse(cond: ReadableSignal<unknown>, then: Branch, otherwise?: Branch | null, options?: StructureOptions): DirectiveResult {
	return ifElseDirective({
		source: cond,
		key: Boolean,
		branch: key => (key ? then : otherwise ?? undefined),
		cache: options?.cache ?? false,
		name: 'ifElse',
	});
}
