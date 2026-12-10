import { DEV } from '../../../../dev/flag.js';
import { usageError } from '../../../../util.js';
import { linkSignal, type LinkSignalsOptions } from '../../../../reactive/link/index.js';
import { isWritableSignal, untrack, type WritableSignal } from '../../../../reactive/signal/index.js';
import { assertPosition } from '../assert-child-part.js';
import { Directive, directive, isPropertyPartInfo, noChange, type PartInfo, type PropertyPartInfo } from '../directive.js';

type Options = LinkSignalsOptions<any, any>;

/** What a link was built from; the link is rebuilt only when one of these changes. */
interface LinkKey {
	readonly source: WritableSignal;
	readonly target: WritableSignal;
	readonly twoWay: boolean | undefined;
	readonly hasConvert: boolean;
	readonly hasConvertBack: boolean;
	readonly cutToTarget: unknown;
	readonly cutToSource: unknown;
}

const sameKey = (a: LinkKey, b: LinkKey): boolean =>
	a.source === b.source && a.target === b.target && a.twoWay === b.twoWay
	&& a.hasConvert === b.hasConvert && a.hasConvertBack === b.hasConvertBack
	&& a.cutToTarget === b.cutToTarget && a.cutToSource === b.cutToSource;

class LinkDirective extends Directive {
	#key: LinkKey | undefined;
	#unlink: (() => void) | undefined;
	// Converters are called through this, so an inline arrow that is new every render does not rebuild the link.
	#options: Options = {};

	constructor(partInfo: PartInfo) {
		super(partInfo);
		assertPosition(isPropertyPartInfo(partInfo), 'link', DEV && 'a property binding, e.g. `.value=${link(sig)}`');
	}

	override update(part: PropertyPartInfo, source: WritableSignal, options: Options = {}): typeof noChange {
		if (!isWritableSignal(source)) {
			throw usageError(DEV && 'std-ui link(): pass a writable signal, `link(sig[, options])`.', 'link');
		}
		this.#options = options;
		const target = (part.element as unknown as Record<string, unknown>)[part.name];
		if (!isWritableSignal(target)) {
			this.#stop();
			if (DEV) {
				throw new Error(`std-ui link(): \`.${part.name}\` on <${part.element.localName}> is not a writable signal. Is the element defined yet?`);
			}
			return noChange;
		}
		// Two-way unless the caller opts out, or `convert` has no `convertBack` (the way back would write an unconverted value).
		const twoWay = options.twoWay ?? (options.convert === undefined || options.convertBack !== undefined);
		const key: LinkKey = {
			source,
			target,
			twoWay,
			hasConvert: options.convert !== undefined,
			hasConvertBack: options.convertBack !== undefined,
			cutToTarget: options.cut?.toTarget,
			cutToSource: options.cut?.toSource,
		};
		if (this.#key && sameKey(this.#key, key)) return noChange;
		this.#stop();
		this.#key = key;
		// Untracked: the first sync reads and writes signals, which must not subscribe the render effect to them.
		this.#unlink = untrack(() => linkSignal(source, target, {
			twoWay,
			convert: key.hasConvert ? v => this.#options.convert!(v) : undefined,
			convertBack: key.hasConvertBack ? v => this.#options.convertBack!(v) : undefined,
			cut: options.cut,
		}));
		return noChange;
	}

	override disconnected(): void {
		this.#stop();
	}

	#stop(): void {
		this.#unlink?.();
		this.#unlink = this.#key = undefined;
	}
}

/**
 * Links a source signal to the signal held by an element property, with `linkSignal(source, target, options)`:
 * two-way by default (`twoWay: false` for one-way; also one-way when `convert` is given without `convertBack`),
 * plus `convert`, `convertBack` and `cut`. Unlike `.prop=${sig}` (which writes the value) and `bind()` (value sync
 * driven by a DOM event), both sides stay signals and no event is involved. The link is removed when the binding is
 * torn down.
 *
 * ```ts
 * t`<my-slider .level=${link(form.level)}></my-slider>`
 * t`<my-slider .level=${link(form.level, { twoWay: false })}></my-slider>`
 * t`<my-slider .level=${link(form.level, { convert: v => v * 10, convertBack: v => v / 10 })}></my-slider>`
 * ```
 */
export const link = directive(LinkDirective);
