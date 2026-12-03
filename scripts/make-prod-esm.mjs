// Usage: node scripts/make-prod-esm.mjs <package dir>   (after `tsc` emitted <package dir>/dist/esm)
// Copies dist/esm to dist/esm-prod with `dev/flag.js` replaced by `export const DEV = false;`.
// package.json `exports` maps the "production" condition to it: a consumer bundler cannot fold the
// runtime `DEV` check (`typeof process`, `globalThis` override), but it can drop code behind a literal.
import fs from 'node:fs';
import path from 'node:path';

const pkg = path.resolve(process.argv[2] ?? '.');
const src = path.join(pkg, 'dist/esm');
const out = path.join(pkg, 'dist/esm-prod');

fs.rmSync(out, { recursive: true, force: true });
const copy = (from, to) => {
	for (const e of fs.readdirSync(from, { withFileTypes: true })) {
		const f = path.join(from, e.name);
		const t = path.join(to, e.name);
		if (e.isDirectory()) copy(f, t);
		else if (e.name.endsWith('.js')) {
			fs.mkdirSync(to, { recursive: true });
			// Maps are not shipped for the production copy; drop the dangling reference.
			fs.writeFileSync(t, fs.readFileSync(f, 'utf8').replace(/\n?\/\/# sourceMappingURL=.*\s*$/, '\n'));
		}
	}
};
copy(src, out);

const flag = path.join(out, 'dev/flag.js');
if (!fs.existsSync(flag)) throw new Error(`${flag} not found: package has no dev/flag.ts`);
fs.writeFileSync(flag, 'export const DEV = false;\n');
console.log(`wrote ${path.relative(process.cwd(), out)}`);
