import { assertChildPart } from '../../assert-child-part.js';
import { Directive, directive, type DirectivePart, type PartInfo } from '../../directive.js';
import { renderWith } from '../../../parts/child-renderers/index.js';
import { isReadableSignal } from '../../../../../reactive/signal/index.js';
import { DEV } from '../../../../../dev/flag.js';
import { usageError } from '../../../../../util.js';
import { BranchRenderer, type BranchSpec } from './renderer.js';

/** A child directive named `name` (for the wrong-position and wrong-source errors) that renders a `BranchSpec`. One per
 *  public function, so an error names the function the user wrote. */
export function branchDirective(name: string) {
	return directive(
		class extends Directive {
			constructor(partInfo: PartInfo) {
				super(partInfo);
				assertChildPart(partInfo, name);
			}

			override update(_part: DirectivePart, spec: BranchSpec) {
				// Types forbid it, but a `.get()` result is an easy mistake: it would make the host re-run for every
				// change, and the slot could not follow it by itself.
				if (!isReadableSignal(spec.source)) {
					throw usageError(
						DEV && `std-ui ${name}(): the first argument must be a signal, got ${typeof spec.source}. Pass the signal itself, or wrap a derived value in computed(() => ...). For a static value use a plain ternary.`,
						name,
					);
				}
				return renderWith(BranchRenderer, spec);
			}
		},
	);
}
