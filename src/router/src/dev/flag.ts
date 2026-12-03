declare const process: { env: Record<string, string | undefined> } | undefined;

// Same switch as `@std-ui/core`'s DEV flag (not part of its public API): `globalThis.__STD_UI_DEV__`
// overrides, otherwise on unless the bundler marks the build as production. The `production` export
// condition (see `scripts/make-prod-esm.mjs`) swaps this whole module for `export const DEV = false;`.
export const DEV: boolean =
	(globalThis as { __STD_UI_DEV__?: boolean }).__STD_UI_DEV__ ??
	(typeof process === 'undefined' || process.env.NODE_ENV !== 'production');
