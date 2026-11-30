import { assertChildPart } from '../../assert-child-part.js';
import { Directive, directive, type DirectivePart, type DirectiveResult, type PartInfo } from '../../directive.js';
import { renderWith } from '../../../parts/child-renderers/index.js';
import { isReadableSignal, type ReadableSignal } from '../../../../../reactive/signal/index.js';
import { DEV } from '../../../../../dev/flag.js';
import { usageError } from '../../../../../util.js';
import { IndexMapRenderer } from './index-renderer.js';
import { RefMapRenderer } from './ref-renderer.js';
import { ROWS, type RowSource } from './ref-row-source.js';

export interface MapOptions {
	/** Rendered instead of the list while it is empty. */
	readonly empty?: () => unknown;
}

class MapDirective extends Directive {
	constructor(partInfo: PartInfo) {
		super(partInfo);
		assertChildPart(partInfo, 'map');
	}

	override update(_part: DirectivePart, source: unknown, row: (...args: any[]) => unknown, empty: (() => unknown) | undefined) {
		if (typeof source === 'object' && source !== null && ROWS in source) {
			return renderWith(RefMapRenderer, { source: source as RowSource<object>, row, empty });
		}
		if (!isReadableSignal(source)) {
			throw usageError(
				DEV && `std-ui map(): the first argument must be a signal of an array or a row source such as a stateArray, got ${typeof source}. Pass the signal itself, not its value.`,
				'map',
			);
		}
		return renderWith(IndexMapRenderer, { source: source as ReadableSignal<readonly unknown[]>, row, empty });
	}
}

const mapDirective = directive(MapDirective);

/**
 * Renders a list that follows its source on its own, so `template()` is not re-run when the list changes. The source
 * is a signal, never a plain array.
 *
 * - A `RowSource` (a `stateArray`): rows are keyed by their object, so a reorder keeps each row's DOM and state, and a
 *   row updates through the signals it binds. `row(item)` runs once per new row.
 * - Any other signal of an array: rows are reused by position, and `row(item, index)` runs again when the list changes.
 *
 *   t`<ul>${map(this.todos, todo => t`<li>${todo.text}</li>`)}</ul>`
 */
export function map<R extends object>(source: RowSource<R>, row: (item: R) => unknown, options?: MapOptions): DirectiveResult;
export function map<T>(source: ReadableSignal<readonly T[] | null | undefined>, row: (item: T, index: number) => unknown, options?: MapOptions): DirectiveResult;
export function map(source: unknown, row: (...args: any[]) => unknown, options?: MapOptions): DirectiveResult {
	return mapDirective(source, row, options?.empty);
}
