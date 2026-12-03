import { DEV } from '../../../../dev/flag.js';
import { usageError } from '../../../../util.js';
import { near } from './errors.js';

// --- Positions where an interpolation cannot be anchored ---------------------------------------------
//
// The HTML parser reads the body of `<title>`, `<textarea>`, `<style>` and `<script>` (and HTML comments)
// as plain text, so a marker comment placed there would become literal text and its part could never find
// its node. These bodies are not bindable: the scanner rejects them with a message that names the property
// binding to use instead. Inside `<svg>`/`<math>` the same tags hold normal markup, so nothing is rejected
// there. Both are rejected in every build; release builds keep a one-line tip, DEV the full message.

/** Opening or closing tag of an element whose content the HTML parser reads as raw text. Closed comments are
 *  matched first (and have no groups) so a tag mentioned inside `<!-- ... -->` is skipped. */
const RAW_TEXT_TAG_RE = /<!--[\s\S]*?-->|<(\/?)(style|script|textarea|title)(?=[\s/>])[^>]*>/gi;

/** Cheap pre-check: can `markup` contain a raw-text tag at all? (No `g` flag, so `.test` keeps no state.) */
const MAY_HAVE_RAW_TEXT_RE = /<(?:style|script|textarea|title)/i;

/** Opening or closing `<svg>`/`<math>` tag; group 3 is `/` for a self-closing one. Skips closed comments like above. */
const FOREIGN_TAG_RE = /<!--[\s\S]*?-->|<(\/?)(svg|math)(?=[\s/>])[^>]*?(\/?)>/gi;

/** True if `markup` ends inside an unclosed `<svg>`/`<math>`, where elements such as `<title>` hold normal markup. */
function insideForeignElement(markup: string): boolean {
	let depth = 0;
	for (const match of markup.matchAll(FOREIGN_TAG_RE)) {
		if (!match[2] || match[3]) continue; // a comment, or self-closing
		depth += match[1] ? -1 : 1;
	}
	return depth > 0;
}

/** True if `markup` ends inside an unclosed HTML comment. */
export function insideComment(markup: string): boolean {
	const commentStart = markup.lastIndexOf('<!--');
	return commentStart !== -1 && markup.indexOf('-->', commentStart + 4) === -1;
}

/** The lowercase tag of the raw-text element (`textarea`, `style`, `script`, `title`) of HTML content
 *  that the end of `markup` sits in, or `null`. `foreignRoot`: the whole template is SVG/MathML
 *  (`svg\`...\``), where those elements are ordinary. */
export function openRawTextElement(markup: string, foreignRoot: boolean): string | null {
	// Fast exit for the common template with no raw-text tag at all: one plain regex test, no match objects.
	if (foreignRoot || !MAY_HAVE_RAW_TEXT_RE.test(markup) || insideForeignElement(markup)) return null;
	let open: string | null = null;
	for (const match of markup.matchAll(RAW_TEXT_TAG_RE)) {
		if (!match[2]) continue; // a comment
		open = match[1] ? null : match[2].toLowerCase();
	}
	return open;
}

/** The alternative to show for each raw-text element, written as the binding to use. */
const RAW_TEXT_ALTERNATIVES: Record<string, string> = {
	textarea:
		'<textarea .value=${text}></textarea> sets the live value, ' +
		'<textarea .defaultValue=${text}></textarea> only the initial one (what a form reset restores)',
	style:
		'in a component, put the CSS in `static styles = css`...`` (parsed once and shared); ' +
		'for a one-off sheet, <style .textContent=${css}></style>',
	title:
		'<title .textContent=${text}></title>, or assign `document.title` when you mean the page title',
	script:
		'<script type="application/json" .textContent=${json}></script> ' +
		'(a script cloned from a template never runs, so use it for data blocks)',
};

/** Error for an interpolation inside the body of an HTML comment. */
export function commentSlotError(): Error {
	return usageError(
		DEV && 'std-ui html: an interpolation inside an HTML comment is not supported (its content is not parsed as markup); remove the ${...} from the comment.',
		'template',
	);
}

/** Error for an interpolation inside the body of `<tag>`. DEV names the exact binding to use instead; release keeps
 *  one short tip (the alternatives table below is dropped there). */
export function rawTextBodyError(tag: string, markup: string): Error {
	return new Error(DEV
		? `std-ui html: an interpolation inside <${tag}> is not supported ${near(markup)}: the HTML parser reads its content as plain text, ` +
			`not markup, so there is nowhere to anchor the value. Bind a property of the element instead: ${RAW_TEXT_ALTERNATIVES[tag]}.`
		: `std-ui html: no \${} inside <${tag}>; bind a property instead (.value or .textContent)`);
}
