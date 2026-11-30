// Body of the bind demo: each section wrapped in `<code-preview>` (section source + helper components as tabs).
import { t, tag, UIElement } from '@std-ui/core';
import '../../shared/code-preview.js';
import form from './sections/form-section.ts?raw';
import custom from './sections/custom-section.ts?raw';
import knob from './sections/knob-control.ts?raw';
import signalKnob from './sections/signal-knob-control.ts?raw';
import customEvent from './sections/custom-event-section.ts?raw';
import swatch from './sections/swatch-control.ts?raw';
import validation from './sections/validation/validation-section.ts?raw';
import conditional from './sections/validation/conditional-section.ts?raw';
import asyncSource from './sections/validation/async-source-section.ts?raw';
import parentKept from './sections/validation/parent-kept-validation-rule-section.ts?raw';
import merged from './sections/validation/merged-control.ts?raw';
import range from './sections/validation/range-control.ts?raw';
import formUiDemo from './sections/form-ui/form-ui-section.ts?raw';
import formFlagsDemo from './sections/form-flags/form-flags-section.ts?raw';

const formFiles = { 'form-section.ts': form };
const customFiles = { 'custom-section.ts': custom, 'knob-control.ts': knob, 'signal-knob-control.ts': signalKnob };
const customEventFiles = { 'custom-event-section.ts': customEvent, 'swatch-control.ts': swatch };
const validationFiles = {
	'validation-section.ts': validation,
	'merged-control.ts (FormElement)': merged,
	'range-control.ts (FormGroup)': range,
};
const conditionalFiles = { 'conditional-section.ts': conditional };
const asyncSourceFiles = { 'async-source-section.ts': asyncSource };
const parentKeptFiles = { 'parent-kept-validation-rule-section.ts': parentKept };
const formUiFiles = { 'form-ui-section.ts': formUiDemo };
const formFlagsFiles = { 'form-flags-section.ts': formFlagsDemo };

@tag('demo-bind-page')
export class DemoBindPage extends UIElement {
	protected override template() {
		return () => {
			return t`
				<code-preview .files=${formFiles}><demo-bind-form-section></demo-bind-form-section></code-preview>
				<code-preview .files=${customFiles}><demo-bind-custom-section></demo-bind-custom-section></code-preview>
				<code-preview .files=${customEventFiles}><demo-bind-custom-event-section></demo-bind-custom-event-section></code-preview>
				<code-preview .files=${validationFiles}>
					<demo-bind-validation-section></demo-bind-validation-section>
				</code-preview>
				<code-preview .files=${conditionalFiles}><demo-bind-conditional-section></demo-bind-conditional-section></code-preview>
				<code-preview .files=${asyncSourceFiles}><demo-bind-async-source-section></demo-bind-async-source-section></code-preview>
				<code-preview .files=${parentKeptFiles}><demo-bind-parent-kept-validation-rule-section></demo-bind-parent-kept-validation-rule-section></code-preview>
				<code-preview .files=${formUiFiles}><demo-bind-form-ui-section></demo-bind-form-ui-section></code-preview>
				<code-preview .files=${formFlagsFiles}>
					<demo-bind-form-flags-section></demo-bind-form-flags-section>
				</code-preview>
			`;
		};
	}
}
