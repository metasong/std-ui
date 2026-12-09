export { LinkedSignal, linkSignal, type CutRef, type LinkBaseOptions, type LinkSignalOptions, type LinkSignalsOptions } from './link/index.js';
export { Computed, computed, DEPTH_ALL, DEPTH_AWARE, isDepthAware, isSignalLike, isState, isWritableSignal, markSignal, peekSignal, pipe, readSignal, State, state, type DepthAware, type DepthOptions, type PipeFn, type PipeFrom, type PipeStage, type Piped, type ReadableSignal, type SignalLike, type SignalOptions, type WritableSignal } from './signal/index.js';
export { effect, type OnCleanup } from './effect/index.js';

import {
	assertNotInReactiveContext as _assertNotInReactiveContext,
	inReactiveContext as _inReactiveContext,
	untrack as _untrack,
	Watcher as _Watcher,
} from './signal/index.js';

/** Grouped re-export of the low-level primitives, named after `Signal.subtle` in the proposed
 * standard signals API (`Signal.subtle.Watcher`, `Signal.subtle.untrack`). Most code should use
 * `store()`/`computed()`/`effect()` instead - reach for `subtle` only when building a custom
 * scheduler or framework integration on top of the dependency graph. */
export const subtle = {
	Watcher: _Watcher,
	untrack: _untrack,
	inReactiveContext: _inReactiveContext,
	assertNotInReactiveContext: _assertNotInReactiveContext,
};
