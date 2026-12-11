import { DEV } from '../../../dev/flag.js';
import { kebab } from '../../../util.js';
import { usageError } from '../../../util.js';
// Attribute <-> property value conversion: the `type`/`converter` half of `@attribute()`'s options
// (see `./attribute.decorator.ts`, same folder). Everything here is pure data + pure functions - no class-field or
// metadata concerns - so it can be read/tested in isolation from *how* a field ends up calling it.

/**
 * type hint for the *default* attribute <-> property conversion: the JS constructor
 * the property's value conceptually is, not a runtime `typeof`/`instanceof` check. Defaults to
 * `String`. Pass an explicit `converter` (below) instead of (or alongside) `type` for anything
 * these five defaults don't cover - `type` just selects which default converter applies when no
 * `converter` is given.
 */
export type AttributeType =
	| StringConstructor
	| NumberConstructor
	| BooleanConstructor
	| ObjectConstructor
	| ArrayConstructor;

/**
 * Explicit, fully custom attribute <-> property conversion for one `@attribute()` field - same
 * shape of the `converter` option. Supplying this overrides whatever default converter `type`
 * would otherwise select.
 */
export interface AttributeConverter<V = unknown> {
	/**
	 * Converts the HTML attribute string (or `null` if absent/removed) into the property value.
	 * `oldValue` is the previous attribute string (`null` if it was absent), as passed to
	 * `attributeChangedCallback`.
	 */
	fromAttribute(value: string | null, oldValue: string | null): V;
	/**
	 * Converts the property value into attribute text, `null` to remove the attribute, or
	 * `undefined` to leave the host attribute unchanged (property → attribute reflection only).
	 */
	toAttribute(value: V, oldValue: V | undefined): string | null | undefined;
}

const stringConverter: AttributeConverter<string> = {
	fromAttribute: value => value ?? '',
	toAttribute: value => (value == null ? null : String(value)),
};

/**
 * Like the other built-in converters, an absent attribute maps to the type's zero value (`''`, `0`, `false`),
 * not to the field's initial value. `Number(value)` rules otherwise: an empty value (`count=""`) is `0` and a
 * non-numeric one (`count="abc"`) is `NaN` (which then reflects back as `"NaN"`, like `input.valueAsNumber`).
 * Use a custom `converter` for other rules (e.g. keep the old value by returning `undefined`).
 */
const numberConverter: AttributeConverter<number> = {
	fromAttribute: value => (value === null ? 0 : Number(value)),
	toAttribute: stringConverter.toAttribute as unknown as AttributeConverter<number>['toAttribute'],
};

const booleanConverter: AttributeConverter<boolean> = {
	// Presence-based, matching `?attr` in `../../template/tag-funcs/html/html.md`: any text (including `""`) means
	// `true`; only an absent/removed attribute means `false`.
	fromAttribute: value => value !== null,
	toAttribute: value => (value ? '' : null),
};

/**
 * Default `Object`/`Array` converter: JSON-serializes the value for the attribute and JSON-parses
 * it back, falling back to `emptyValue` (`{}` / `[]`) when the attribute is absent or unparsable.
 * `toAttribute` deliberately returns `''` (present-but-empty), not `null` (removed), for a falsy
 * value, so the attribute always reflects *some* JSON text once the property has ever been set -
 * as the default convention.
 */
function jsonConverter<V>(emptyValue: V): AttributeConverter<V> {
	return {
		fromAttribute: value => {
			if (!value) return emptyValue;
			try { return JSON.parse(value) as V; } catch { return emptyValue; }
		},
		toAttribute: value => (value ? JSON.stringify(value) : ''),
	};
}

/** `type` -> default `AttributeConverter`, keyed by constructor identity. */
const defaultConverters = new Map<AttributeType, AttributeConverter<unknown>>([
	[String, stringConverter],
	[Number, numberConverter],
	[Boolean, booleanConverter],
	[Object, jsonConverter({})],
	[Array, jsonConverter([])],
]);

/**
 * Infers the default `AttributeType` from a field's own initial value, for when `@attribute()` is
 * given neither `type` nor `converter` - so an obviously-numeric/boolean/object/array initializer
 * (`count = 0`, `active = false`, `config = {}`, `tags = []`) doesn't also need `type: Number` /
 * `Boolean` / `Object` / `Array` spelled out redundantly. `null`/`undefined`/anything else falls
 * back to `String`, matching the pre-existing default.
 */
export function inferAttributeType(value: unknown): AttributeType {
	if (Array.isArray(value)) return Array;
	switch (typeof value) {
		case 'number': return Number;
		case 'boolean': return Boolean;
		case 'object': return value === null ? String : Object;
		default: return String;
	}
}

/**
 * One extra write-only host attribute of `reflectTo`: `true` uses the field's own converter, an
 * `AttributeType` picks that built-in converter, a function serializes by hand (`null` removes the attribute).
 */
export type ReflectTarget<V = unknown> = true | AttributeType | ((value: V) => string | null);

/** Turns a `ReflectTarget` into a serializer; `fieldConverter` is read lazily because it may still be inferred. */
export function resolveReflectTarget(target: ReflectTarget, fieldConverter: () => AttributeConverter): (value: unknown, oldValue: unknown) => string | null | undefined {
	if (target === true) return (value, oldValue) => serializeAttribute(value, oldValue, fieldConverter());
	// A built-in constructor is itself a function, so it has to be told apart from a custom serializer first.
	if (defaultConverters.has(target as AttributeType)) {
		const converter = resolveConverter(target as AttributeType, undefined);
		return (value, oldValue) => serializeAttribute(value, oldValue, converter);
	}
	return value => (target as (value: unknown) => string | null)(value);
}

/** Picks `converter` if given, else the default converter for `type` (`String` if omitted). */
export function resolveConverter<V>(type: AttributeType | undefined, converter: AttributeConverter<V> | undefined): AttributeConverter<V> {
	if (converter) return converter;
	const resolved = defaultConverters.get(type ?? String);
	if (!resolved) {
		throw usageError(DEV && "@attribute(): no default converter for this 'type' - pass a 'converter' option instead.", '@attribute');
	}
	return resolved as AttributeConverter<V>;
}

/** Parses an attribute string (or `null` if absent/removed) into a property value, via `converter`. */
export const parseAttribute = (value: string | null, oldValue: string | null, c: AttributeConverter): unknown => c.fromAttribute(value, oldValue);

/** Serializes a property value into attribute text via `converter`: `null` removes the attribute; `undefined` leaves it. */
export const serializeAttribute = (value: unknown, oldValue: unknown, c: AttributeConverter): string | null | undefined => c.toAttribute(value, oldValue);

/** `maxCount` -> `max-count`: default attribute name for a camelCase (or plain) field name. */
export function toAttributeName(key: PropertyKey): string {
	return kebab(String(key));
}
