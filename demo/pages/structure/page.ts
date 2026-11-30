// Body of the structure demo: each section wrapped in `<code-preview>`.
import { t, tag, UIElement } from '@std-ui/core';
import '../../shared/code-preview.js';
import ifElse from './sections/if-else-section.ts?raw';
import list from './sections/list-section.ts?raw';
import match from './sections/match-section.ts?raw';
import switchCase from './sections/switch-case-section.ts?raw';

const ifElseFiles = { 'if-else-section.ts': ifElse };
const switchCaseFiles = { 'switch-case-section.ts': switchCase };
const matchFiles = { 'match-section.ts': match };
const listFiles = { 'list-section.ts': list };

@tag('demo-structure-page')
export class DemoStructurePage extends UIElement {
	protected override template() {
		return () => {
			return t`
				<code-preview .files=${ifElseFiles}><demo-structure-if-else-section></demo-structure-if-else-section></code-preview>
				<code-preview .files=${switchCaseFiles}><demo-structure-switch-case-section></demo-structure-switch-case-section></code-preview>
				<code-preview .files=${matchFiles}><demo-structure-match-section></demo-structure-match-section></code-preview>
				<code-preview .files=${listFiles}><demo-structure-list-section></demo-structure-list-section></code-preview>
			`;
		};
	}
}
