// Tiny TypeScript/JavaScript tokenizer for the demo code tabs: comments, strings, template literals
// (nesting `${ ... }` and inner backticks is handled), keywords, numbers and decorators. HTML inside
// t`` / svg`` / html`` is highlighted too (tags, attributes, values), with `${ }` scanned as code. No dependencies.

export type TokenKind = 'comment' | 'string' | 'keyword' | 'number' | 'decorator' | 'tag' | 'attr' | 'plain';
export interface Token { readonly kind: TokenKind; readonly text: string }

const KEYWORDS = new Set((
	'abstract as async await break case catch class const continue debugger default delete do else enum export ' +
	'extends false finally for from function get if implements import in instanceof interface let new null of ' +
	'override private protected public readonly return set static super switch this throw true try type typeof ' +
	'undefined var void while yield declare keyof satisfies unknown never any string number boolean object'
).split(' '));

const IDENT = /[A-Za-z_$][\w$]*/y;
const NUMBER = /\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?/iy;
const TAGGED_HTML = /(?:^|[^\w$.])(?:t|svg|html)$/;
const TAG_OPEN = /<\/?[A-Za-z][\w-]*/y;
// Covers `@click`, `.prop`, `?bool`, `data-x`; stops before `${` so expressions are scanned as code.
const ATTR_NAME = /(?:[^\s=>"'/$`\\]|\$(?!\{))+/y;

function skipQuoted(src: string, i: number): number {
	const quote = src[i++];
	while (i < src.length && src[i] !== quote && src[i] !== '\n') i += src[i] === '\\' ? 2 : 1;
	return Math.min(i + 1, src.length);
}

/** `i` is at the opening backtick; returns the index after the closing one. */
function skipTemplate(src: string, i: number): number {
	i++;
	while (i < src.length) {
		const ch = src[i];
		if (ch === '\\') i += 2;
		else if (ch === '`') return i + 1;
		else if (ch === '$' && src[i + 1] === '{') i = skipBraces(src, i + 2);
		else i++;
	}
	return src.length;
}

/** `i` is just after `${`; returns the index after the matching `}`. */
function skipBraces(src: string, i: number): number {
	let depth = 1;
	while (i < src.length) {
		const ch = src[i];
		if (ch === '`') i = skipTemplate(src, i);
		else if (ch === "'" || ch === '"') i = skipQuoted(src, i);
		else if (ch === '{') { depth++; i++; }
		else if (ch === '}') { if (--depth === 0) return i + 1; i++; }
		else i++;
	}
	return src.length;
}

function match(re: RegExp, src: string, i: number): string | undefined {
	re.lastIndex = i;
	return re.exec(src)?.[0];
}

/** `i` is at the opening backtick of an HTML template; returns the index after the closing backtick. */
function scanHtml(src: string, i: number, out: Token[]): number {
	const emit = (kind: TokenKind, end: number): void => {
		end = Math.min(end, src.length);
		out.push({ kind, text: src.slice(i, end) });
		i = end;
	};
	let inTag = false;
	let quote = '';
	emit('string', i + 1);
	while (i < src.length) {
		const ch = src[i];
		if (ch === '`') { emit('string', i + 1); return i; }
		if (ch === '$' && src[i + 1] === '{') {
			emit('plain', i + 2);
			i = scanCode(src, i, out, true);
			if (src[i] === '}') emit('plain', i + 1);
		} else if (quote) {
			if (ch === quote) { quote = ''; emit('string', i + 1); continue; }
			let j = i + (ch === '\\' ? 2 : 1);
			while (j < src.length && src[j] !== quote && src[j] !== '`' && !(src[j] === '$' && src[j + 1] === '{') && src[j] !== '\\') j++;
			emit('string', j);
		} else if (!inTag) {
			const open = ch === '<' ? match(TAG_OPEN, src, i) : undefined;
			if (src.startsWith('<!--', i)) {
				const close = src.indexOf('-->', i);
				emit('comment', close < 0 ? src.length : close + 3);
			} else if (open) {
				emit('tag', i + open.length);
				inTag = true;
			} else {
				let j = i + (ch === '\\' ? 2 : 1);
				while (j < src.length && !'<`$\\'.includes(src[j])) j++;
				emit('plain', j);
			}
		} else if (ch === '>') { emit('tag', i + 1); inTag = false; }
		else if (ch === '/' && src[i + 1] === '>') { emit('tag', i + 2); inTag = false; }
		else if (ch === '"' || ch === "'") { quote = ch; emit('string', i + 1); }
		else {
			const attr = match(ATTR_NAME, src, i);
			emit(attr ? 'attr' : 'plain', i + (attr?.length ?? 1));
		}
	}
	return src.length;
}

/**
 * Scans code from `start`. Nested (inside `${ }`): stops at the unmatched `}` and returns its index;
 * otherwise returns the end of `src`.
 */
function scanCode(src: string, start: number, out: Token[], nested = false): number {
	let i = start;
	let plainStart = i;
	let depth = 0;

	const flush = (): void => {
		if (plainStart < i) out.push({ kind: 'plain', text: src.slice(plainStart, i) });
	};
	const push = (kind: TokenKind, end: number): void => {
		flush();
		out.push({ kind, text: src.slice(i, end) });
		i = plainStart = end;
	};

	while (i < src.length) {
		const ch = src[i];
		const next = src[i + 1];
		if (ch === '/' && next === '/') {
			const eol = src.indexOf('\n', i);
			push('comment', eol < 0 ? src.length : eol);
		} else if (ch === '/' && next === '*') {
			const close = src.indexOf('*/', i + 2);
			push('comment', close < 0 ? src.length : close + 2);
		} else if (ch === "'" || ch === '"') {
			push('string', skipQuoted(src, i));
		} else if (ch === '`') {
			if (TAGGED_HTML.test(src.slice(Math.max(0, i - 8), i))) {
				flush();
				i = plainStart = scanHtml(src, i, out);
			} else push('string', skipTemplate(src, i));
		} else if (nested && ch === '{') {
			depth++;
			i++;
		} else if (nested && ch === '}') {
			if (depth-- === 0) { flush(); return i; }
			i++;
		} else if (ch === '@' && /[A-Za-z_]/.test(next ?? '')) {
			push('decorator', i + 1 + match(IDENT, src, i + 1)!.length);
		} else if (/\d/.test(ch)) {
			push('number', i + match(NUMBER, src, i)!.length);
		} else if (/[A-Za-z_$]/.test(ch)) {
			const word = match(IDENT, src, i)!;
			if (KEYWORDS.has(word)) push('keyword', i + word.length);
			else i += word.length;
		} else {
			i++;
		}
	}
	flush();
	return src.length;
}

export function tokenize(src: string): Token[] {
	const out: Token[] = [];
	scanCode(src, 0, out);
	return out;
}
