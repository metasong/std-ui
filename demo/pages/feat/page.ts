// Body of the feat demo: each section wrapped in `<code-preview>`.
import { t, tag, UIElement } from '@std-ui/core';
import '../../shared/code-preview.js';
import clock from './sections/clock-section.ts?raw';
import decorator from './sections/decorator-section.ts?raw';

import computedSkip from './sections/computed-skip-section.ts?raw';
import signalBinding from './sections/signal-binding-section.ts?raw';
import linkDemo from './sections/link-section.ts?raw';
import toSignalEvent from './sections/to-signal-event-section.ts?raw';

const computedSkipFiles = { 'computed-skip-section.ts': computedSkip };
const signalBindingFiles = { 'signal-binding-section.ts': signalBinding };
const linkFiles = { 'link-section.ts': linkDemo };
const clockFiles = { 'clock-section.ts': clock };
const decoratorFiles = { 'decorator-section.ts': decorator };
const toSignalEventFiles = { 'to-signal-event-section.ts': toSignalEvent };

@tag('demo-feat-page')
export class DemoFeatPage extends UIElement {
	protected override template() {
		return () => {
			return t`
				<code-preview .files=${clockFiles}><demo-feat-clock-section></demo-feat-clock-section></code-preview>
				<code-preview .files=${decoratorFiles}><demo-feat-decorator-section></demo-feat-decorator-section></code-preview>
				<code-preview .files=${computedSkipFiles}><demo-feat-computed-skip-section></demo-feat-computed-skip-section></code-preview>
				<code-preview .files=${signalBindingFiles}><demo-feat-signal-binding-section></demo-feat-signal-binding-section></code-preview>
				<code-preview .files=${linkFiles}><demo-feat-link-section></demo-feat-link-section></code-preview>
				<code-preview .files=${toSignalEventFiles}><demo-feat-to-signal-event-section></demo-feat-to-signal-event-section></code-preview>
			`;
		};
	}
}
