import { ChildPart } from '../../../parts/child-part.js';
import { ChildRenderer } from '../../../parts/child-renderers/index.js';
import { Effect } from '../../../../../reactive/effect/effect.js';
import { computed, type ReadableSignal } from '../../../../../reactive/signal/index.js';
import { untrack } from '../../../../../reactive/signal/tracking.js';
import { cache } from '../../cache/index.js';

/** What `ifElse`, `switchCase` and `match` each reduce to: which branch a value selects, and what it renders. */
export interface BranchSpec {
	/** Always a signal: the directive's own effect follows it, so the host's `template()` is not re-run. */
	readonly source: ReadableSignal<unknown>;
	/** Identifies the selected branch; two values with the same key render the same branch. */
	readonly key: (value: unknown) => unknown;
	/** The callback for `key`, or `undefined` to render nothing. */
	readonly branch: (key: unknown) => (() => unknown) | undefined;
	/** Keep the DOM of a branch that is switched away from, see `cache`. */
	readonly cache: boolean;
	/** The function name; labels the effect in cycle errors. */
	readonly name: string;
}

/**
 * Renders the branch a `BranchSpec` selects through an inner `ChildPart`, which is what reuses `cache`.
 *
 * `ChildPart` only follows a signal that is itself the bound value, and a directive's `update()` runs inside the
 * host's template effect. A signal passed as an argument would therefore subscribe the whole template if it were
 * read there, so this renderer reads it in its own effect.
 */
export class BranchRenderer extends ChildRenderer<BranchSpec> {
	readonly #inner: ChildPart;
	/** Created on the first `update()` and kept; each later `update()` retargets it. */
	#effect: Effect | undefined;

	constructor(anchor: Comment, host?: unknown) {
		super(anchor, host);
		const marker = document.createComment('');
		anchor.before(marker);
		this.#inner = new ChildPart(marker, host);
	}

	update(spec: BranchSpec): boolean {
		// A `computed` skips a change that selects the same branch, so the effect does not re-run for it.
		const key = computed(() => spec.key(spec.source.get()));
		const action = () => this.#show(spec, key.get());
		// The host re-runs `template()` with fresh callbacks, which may close over other signals, so the effect
		// is retargeted: it runs the new body now and drops the old dependencies. It is not left as is.
		if (this.#effect) this.#effect.retarget(action);
		else this.#effect = new Effect(action, null, `structure directive (${spec.name})`);
		return true;
	}

	/** Runs the branch tracked, so signals it reads re-render it in place instead of re-running the host. */
	#show(spec: BranchSpec, key: unknown): void {
		const out = spec.branch(key)?.();
		// Untracked: instantiating the branch's template must not make this effect depend on its parts.
		untrack(() => this.#inner.update([spec.cache ? cache(out) : out]));
	}

	override disconnect(): void {
		this.#stopEffect();
		this.#inner.disconnect();
	}

	dispose(): void {
		this.#stopEffect();
		this.#inner.dispose();
	}

	#stopEffect(): void {
		this.#effect?.dispose();
		this.#effect = undefined;
	}
}
