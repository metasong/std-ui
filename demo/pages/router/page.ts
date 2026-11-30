// Body of the router demo: each section wrapped in `<code-preview>`.
import { t, tag, UIElement } from '@std-ui/core';
import '../../shared/code-preview.js';
import announcer from './sections/announcer-section.ts?raw';
import full from './sections/app-section.ts?raw';
import pages from './sections/pages.ts?raw';
import viewTransitionCss from './sections/view-transition-section.css.ts?raw';
import viewTransition from './sections/view-transition-section.ts?raw';

const fullFiles = { 'app-section.ts': full, 'pages.ts': pages };
const announcerFiles = { 'announcer-section.ts': announcer, 'pages.ts': pages };
const viewTransitionFiles = {
	'view-transition-section.ts': viewTransition,
	'view-transition-section.css.ts': viewTransitionCss,
	'pages.ts': pages,
};

@tag('demo-router-page')
export class DemoRouterPage extends UIElement {
	protected override template() {
		return () => {
			return t`
				<code-preview .files=${fullFiles}><demo-router-full-section></demo-router-full-section></code-preview>
				<code-preview .files=${announcerFiles}><demo-router-announcer-section></demo-router-announcer-section></code-preview>
				<code-preview .files=${viewTransitionFiles}><demo-router-view-transition-section></demo-router-view-transition-section></code-preview>
			`;
		};
	}
}
