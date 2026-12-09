export {
	tag,
	attribute,
	defineElement,
	defineAttributes,
	UIElement,
	type AttributeConverter,
	type AttributeOptions,
	type AttributesMap,
	type AttributeType,
} from './element/ui-element.js';
export { addClassHooks, type UIElementHooks, type Cleanup } from './element/ui-element-hooks.js';
export { UIFeat } from './element/feat/index.js';
export { createClassRegistry, ownMetadata, metadataSymbol, type ClassRegistry } from './element/decorators/index.js';
export { querySlotted, querySlottedNodes, getSlotContent, snapshotLightChildren, type QuerySlottedOptions } from './element/decorators/index.js';
export {
	t,
	svg,
	math,
	render,
	unsafeHtml,
	Directive,
	ResolvingDirective,
	type DirectiveFunction,
	type DirectiveResult,
	type Reactive,
	type ReactiveArgs,
	directive,
	noChange,
	PartType,
	registerCustomAttribute,
	WILDCARD,
	css,
	unsafeCss,
	CSSResult,
	hostSelectorsToScope,
	type TemplateResult,
	type Rendered,
	type RenderOptions,

	type DirectivePart,
	type Part,
	type CustomAttribute,
	type AttributeInfo,
	type AttributeValue,
	type Modifier,
	type PartInfo,
	type ElementPartInfo,
	type CSSResultGroup,
} from './element/template/index.js';
export { raw, type RawValue } from './element/template/parts/raw-value.js';
export { bind, createBind, link, classMap, styleMap, cache, ifElse, switchCase, match, map, CHANGES, ROWS, RowOpType, rows, ref, createRef, createRefs } from './element/template/directives/index.js';
export type { MapOptions, MatchCase, RowChangeReader, RowOp, RowSource, StructureOptions, SwitchCases, BindAccessor, BindOptions, BindPlugin, BindPluginContext, BindSource, Ref, Refs, RefCallback, RefOrCallback } from './element/template/directives/index.js';
export {
	computed,
	effect,
	subtle,
	Computed,
	isState,
	type OnCleanup,
	state,
	type ReadableSignal,
	type SignalLike,
	type WritableSignal,
	DEPTH_ALL,
	DEPTH_AWARE,
	isDepthAware,
	readSignal,
	type DepthAware,
	type DepthOptions,
	isSignalLike,
	isWritableSignal,
	markSignal,
	peekSignal,
	pipe,
	type PipeFn,
	type PipeFrom,
	type PipeStage,
	type Piped,
	type SignalOptions,
	State,
	LinkedSignal,
	linkSignal,
	type CutRef,
	type LinkBaseOptions,
	type LinkSignalOptions,
	type LinkSignalsOptions,
} from './reactive/index.js';
export { ChildRenderer, TemplateRenderer, renderWith } from './element/template/parts/child-renderers/index.js';
export { AttributePart, ChildPart, EventPart, EVENT_OPTIONS, withEventOptions } from './element/template/parts/index.js';
export { DEV } from './dev/flag.js';
export { once } from './dev/once.js';
export { assertChildPart, assertPosition } from './element/template/directives/assert-child-part.js';
/** @internal Keyed row reconciler: used by `map`. */
export { KeyedRows, type KeyedEntries } from './element/template/directives/_lib/keyed-rows/index.js';
