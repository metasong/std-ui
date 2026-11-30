import type { DirectiveResult } from '../../directive.js';
import type { ReadableSignal } from '../../../../../reactive/signal/index.js';
import { branchDirective } from '../branch/directive.js';
import type { Branch, StructureOptions } from '../types.js';

const matchDirective = branchDirective('match');

/** `[predicate, branch]`: the first pair whose predicate returns true is rendered. */
export type MatchCase<T> = readonly [predicate: (value: T) => boolean, branch: Branch];

/**
 * Renders the branch of the first predicate that accepts the signal `value`, else `fallback`, else nothing. Use it
 * for ranges, objects and several conditions. The slot follows `value` on its own, so `template()` is not re-run,
 * and a change that stays in the same case renders nothing. Cache is **on** by default; pass `{ cache: false }` to
 * rebuild a case each time it is selected. Signals read by a predicate are dependencies too.
 *
 *   t`${match(this.score, [[s => s >= 90, () => t`A`], [s => s >= 80, () => t`B`]], () => t`C`)}`
 */
export function match<T>(value: ReadableSignal<T>, cases: readonly MatchCase<T>[], fallback?: Branch | null, options?: StructureOptions): DirectiveResult {
	return matchDirective({
		source: value,
		// The index, not the value: 3 and 5 both selecting "few" must count as the same branch.
		key: v => cases.findIndex(([predicate]) => predicate(v as T)),
		branch: key => ((key as number) >= 0 ? cases[key as number]![1] : fallback ?? undefined),
		cache: options?.cache ?? true,
		name: 'match',
	});
}
