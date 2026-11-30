import { Directive, directive, assertChildPart, renderWith, type DirectivePart, type DirectiveResult, type PartInfo } from '@std-ui/core';
import { DEV } from '../../../../dev/flag.js';
import { MapByKeyRenderer } from './map-by-key-renderer.js';

const EMPTY_KEY = Symbol('mapByKey.empty');

class MapByKeyDirective extends Directive {
	constructor(partInfo: PartInfo) {
		super(partInfo);
		assertChildPart(partInfo, 'mapByKey');
	}

	override update(
		_part: DirectivePart,
		items: Iterable<unknown> | null | undefined,
		keyFn: (item: unknown, index: number) => unknown,
		template: (item: unknown, index: number) => unknown,
		empty?: () => unknown,
	) {
		const entries: { key: unknown; value: unknown }[] = [];
		const seen = new Set<unknown>();
		let index = 0;
		for (const item of items ?? []) {
			const key = keyFn(item, index);
			if (seen.has(key)) throw new Error(DEV ? `std-ui mapByKey(): duplicate key ${String(key)}.` : 'mapByKey(): duplicate key');
			seen.add(key);
			entries.push({ key, value: template(item, index) });
			index++;
		}
		// Symbol key can't collide with user keys, and keeps the fallback row alive across re-renders.
		if (index === 0 && empty) entries.push({ key: EMPTY_KEY, value: empty() });
		return renderWith(MapByKeyRenderer, entries);
	}
}

/**
 * Keyed list rendering. Items with the same key keep their DOM (and state) when reordered.
 * For fixed-order lists, use `items.map(...)` instead.
 *
 *   t`<ul>${mapByKey(todos, (t) => t.id, (t) => t`<li>${t.text}</li>`)}</ul>`
 */
const mapByKeyDirective = directive(MapByKeyDirective);

export function mapByKey<T>(
	items: Iterable<T> | null | undefined,
	keyFn: (item: T, index: number) => unknown,
	template: (item: T, index: number) => unknown,
	empty?: () => unknown,
): DirectiveResult {
	return mapByKeyDirective(items, keyFn as (item: unknown, index: number) => unknown, template as (item: unknown, index: number) => unknown, empty);
}
