// Shared typing for features (`check`, `changes`, `formUi`, ...): each one adds a mixin to a signal
// and, on a store, to every node of its tree. A feature registers itself by augmenting `Features` (the mixin for a node
// holding `T`) and, if it has array-only / object-only members, `ArrayExtras` / `ObjectExtras`; then `WithFeature<S, 'name'>` types
// the tree with it, keeping whatever other features are already on `S`.

import type { KeyedStateArray, StateArray } from '../store/array/index.js';
import type { StateObject } from '../store/object/index.js';

/** Mixin per feature for a node whose value is `T`. Augmented by each feature's module. */
// Params are unused here but must keep the same names so module augmentations merge.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export interface Features<T> {}
/** Extra members per feature on array nodes whose items are `U`. Augmented by features that need them. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export interface ArrayExtras<U> {}
/** Extra members per feature on object nodes whose value is `T`. Augmented by features that need them. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export interface ObjectExtras<T> {}

/** The item node type of an array tree `S`, read from `S` itself so features already on the items are kept. */
export type ItemOf<S> = S extends { readonly [index: number]: infer I } ? NonNullable<I> : never;

type Feature = keyof Features<any>;
type Mixin<K extends Feature, T> = Features<T>[K];
// Fall back to `unknown` (identity in `&`) so features without extras don't need to declare empty ones.
type ArrayExtra<K extends Feature, U> = K extends keyof ArrayExtras<U> ? ArrayExtras<U>[K] : unknown;
type ObjectExtra<K extends Feature, T> = K extends keyof ObjectExtras<T> ? ObjectExtras<T>[K] : unknown;

/** The key lookup of a keyed array, re-typed so its items resolve to `WithFeature`; nothing for an unkeyed one. */
type KeyedMembers<S, U, K extends Feature> = S extends KeyedStateArray<any, any>
	? {
			byKey(key: unknown): WithFeature<ItemOf<S>, K> | undefined;
			peekByKey(key: unknown): WithFeature<ItemOf<S>, K> | undefined;
			upsert(value: U): WithFeature<ItemOf<S>, K>;
		}
	: unknown;

/**
 * A store `S` with feature `K` on every node (members and items too). Built on `S` itself, not
 * rebuilt, so other features already on it are kept.
 */
export type WithFeature<S, K extends Feature> =
	S extends StateArray<infer U, any>
		? // `at`/index are re-typed first so items resolve to `WithFeature` instead of the bare `S` item type.
			{
				at(index: number): WithFeature<ItemOf<S>, K> | undefined;
				readonly [index: number]: WithFeature<ItemOf<S>, K> | undefined;
			} & KeyedMembers<S, U, K> &
				S &
				Mixin<K, U[]> &
				ArrayExtra<K, U>
		: S extends StateObject<infer T, infer M, any>
			? // `_` maps declared members `M`; the `T` keys below are the plain value view. Both must be wrapped.
				{ readonly _: { readonly [P in keyof M]: WithFeature<M[P], K> }; at(key: string): WithFeature<M[keyof M], K> | undefined } & {
					readonly [P in keyof T]: WithFeature<S[P & keyof S], K>;
				} & S &
					Mixin<K, T> &
					ObjectExtra<K, T>
			: // Leaf signals only expose `get()`; anything else (non-store) passes through untouched.
				S extends { get(): infer T }
				? S & Mixin<K, T>
				: S;
