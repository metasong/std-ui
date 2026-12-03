export { tag, defineElement } from './tag/index.js';
export { attribute, type AttributeOptions } from './attribute/attribute.decorator.js';
export { defineAttributes, type AttributesMap } from './attribute/define-attributes.js';
export { addClassFinalizer, type ClassFinalizer } from './class-finalizers.js';
export { type AttributeConverter, type AttributeType } from './attribute/converter.js';
export { parseAttribute, serializeAttribute } from './attribute/converter.js';
export {
	defineObservedAttributes,
	attributeDefs,
	resolveInferredConverter,
	type AttributeDef,
} from './attribute/metadata.js';
export { wireReflectedAttributes } from './attribute/wire-reflect.js';
export { createClassRegistry, ownMetadata, metadataSymbol, type ClassRegistry } from './class-registry.js';
export { querySlotted, querySlottedNodes, type QuerySlottedOptions } from './query-slotted/query-slotted.decorator.js';
export { getSlotContent, snapshotLightChildren } from './query-slotted/slot-content.js';
