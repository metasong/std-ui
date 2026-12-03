import { describe, expect, it } from 'vitest';
import { insideComment, openRawTextElement, rawTextBodyError } from './unsupported-context.js';

describe('openRawTextElement', () => {
	it('returns the lowercase tag of the raw-text element the markup ends in', () => {
		expect(openRawTextElement('<p>x</p><TITLE class="a">abc ', false)).toBe('title');
		expect(openRawTextElement('<textarea rows="2">', false)).toBe('textarea');
		expect(openRawTextElement('<STYLE>p { color: ', false)).toBe('style');
		expect(openRawTextElement('<script type="application/json">', false)).toBe('script');
	});

	it.each([
		['after the element closed', '<title>t</title><p>'],
		['in plain markup', '<div class="a">'],
		['for a longer tag name', '<titlex>'],
		['while the opening tag is still open (an attribute slot)', '<textarea '],
	])('returns null %s', (_name, markup) => {
		expect(openRawTextElement(markup, false)).toBeNull();
	});

	it('ignores raw-text tags in foreign content', () => {
		expect(openRawTextElement('<svg><title>', false)).toBeNull();
		expect(openRawTextElement('<math><style>', false)).toBeNull();
		expect(openRawTextElement('<title>', true)).toBeNull();
		expect(openRawTextElement('<svg></svg><title>', false)).toBe('title');
		expect(openRawTextElement('<svg/><title>', false)).toBe('title');
	});

	it('ignores raw-text and svg tags inside closed comments', () => {
		expect(openRawTextElement('<!-- <title> --><p>', false)).toBeNull();
		expect(openRawTextElement('<!-- <svg> --><title>', false)).toBe('title');
		expect(openRawTextElement('<title>a</title><!-- </title> -->', false)).toBeNull();
	});
});

describe('insideComment', () => {
	it('is true only while a comment is unclosed', () => {
		expect(insideComment('<!-- a ')).toBe(true);
		expect(insideComment('<!-- a --> b')).toBe(false);
		expect(insideComment('<p>')).toBe(false);
	});
});

describe('rawTextBodyError', () => {
	it.each([
		['textarea', /<textarea \.value=\$\{text\}>.*\.defaultValue/s],
		['style', /static styles = css.*<style \.textContent=\$\{css\}>/s],
		['title', /<title \.textContent=\$\{text\}>.*document\.title/s],
		['script', /<script type="application\/json" \.textContent=\$\{json\}>/],
	])('names the binding to use instead for <%s>', (tag, hint) => {
		const message = rawTextBodyError(tag, `<${tag}>abc `).message;
		expect(message).toContain(`inside <${tag}>`);
		expect(message).toMatch(hint);
	});
});
