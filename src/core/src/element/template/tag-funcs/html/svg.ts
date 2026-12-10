import type { TemplateResult } from './index.js';

/**
 * svg parent tag and namespace wrapper for svg markup that's pure SVG content with no `<svg>` wrapper of its own - e.g. a
 * reusable snippet meant to be interpolated as a child of an existing `<svg>` element:
 *
 *   const dot = (r: number) => svg`<circle r=${r} />`;
 *   t`<svg viewBox="0 0 10 10">${dot(3)}</svg>`;
 *
 * If your markup already includes its own top-level `<svg>...</svg>`, plain `t` works fine - the parser assigns the SVG namespace as soon as it sees the `<svg>` tag, even inside a `<template>`.
 * `svg` is only needed for namespace-less fragments like the `<circle>` above.
 */
export function svg(strings: TemplateStringsArray, ...values: unknown[]): TemplateResult {
	return { strings, values, type: 'svg' };
}
