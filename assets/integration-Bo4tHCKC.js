import{A as e,L as t,M as n,_ as r,a as i,f as a,g as o,i as s,p as c,q as l,s as u,z as d}from"./index-B0L1RYax.js";import"./code-preview-WpKWF3K2.js";import{a as f,n as p,r as m,t as h}from"./range-control-BEVMiM8a.js";import{t as g}from"./virtualize-list-styles-BKLlFugX.js";var _=Object.create,v=Object.defineProperty,y=Object.getOwnPropertyDescriptor,b=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),x=e=>{throw TypeError(e)},S=(e,t,n)=>t in e?v(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,ee=(e,t)=>v(e,`name`,{value:t,configurable:!0}),te=e=>[,,,_(e?.[b(`metadata`)]??null)],C=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],w=e=>e!==void 0&&typeof e!=`function`?x(`Function expected`):e,ne=(e,t,n,r,i)=>({kind:C[e],name:t,metadata:r,addInitializer:e=>n._?x(`Already initialized`):i.push(w(e||null))}),re=(e,t)=>S(t,b(`metadata`),e[3]),ie=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},ae=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=C[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),b=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&y(d<4?i:{get[n](){return E(this,a)},set[n](e){return D(this,a,e)}},n));d?p&&d<4&&ee(a,(d>2?`set `:d>1?`get `:``)+n):ee(i,n);for(var S=r.length-1;S>=0;S--)l=ne(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>oe(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?E:se)(e,i,d^4?a:b.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>D(e,i,t,d^4?a:b.set):(e,t)=>e[n]=t)),s=(0,r[S])(d?d<4?p?a:b[h]:d>4?void 0:{get:b.get,set:b.set}:i,l),c._=1,d^4||s===void 0?w(s)&&(d>4?g.unshift(s):d?p?a=s:b[h]=s:i=s):typeof s!=`object`||!s?x(`Object expected`):(w(o=s.get)&&(b.get=o),w(o=s.set)&&(b.set=o),w(o=s.init)&&g.unshift(o));return d||re(e,i),b&&v(i,n,b),p?d^4?a:b:i},T=(e,t,n)=>t.has(e)||x(`Cannot `+n),oe=(e,t)=>Object(t)===t?e.has(t):x(`Cannot use the "in" operator on this value`),E=(e,t,n)=>(T(e,t,`read from private field`),n?n.call(e):t.get(e)),D=(e,t,n,r)=>(T(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),se=(e,t,n)=>(T(e,t,`access private method`),n),O,k,ce,A=a({email:``,first:``,last:``,start:``,end:``}).with(o).with(c);A.email.check.validators.set([f(`Email is required`),m(`Not a valid email`)]),A.first.check.validators.set([f(`First name required`)]),A.last.check.validators.set([f(`Last name required`)]),A.start.check.validators.set([f(`Start required`)]),A.end.check.validators.set([f(`End required`),e=>!e||!A.start.get()||String(e)>=String(A.start.get())?void 0:{flag:r.rangeUnderflow,message:`End is before start`}]),O=[t(`demo-integration-signup`)];var j=class extends (ce=n){static styles=d`
		input:read-only:not([type='checkbox']):not([type='radio']),
		textarea:read-only {
			background-color: var(--std-sys-color-surface-container-high);
			color: var(--std-sys-color-on-surface-variant);
		}

		input:disabled:not([type='checkbox']):not([type='radio']),
		textarea:disabled {
			opacity: 0.65;
			cursor: not-allowed;
		}

		.demo-form-toggles {
			display: flex;
			flex-wrap: wrap;
			gap: 0.75rem 1rem;
			margin: 0.5rem 0 0;
			font-size: 0.875rem;
		}

		.demo-form-toggles label {
			display: inline-flex;
			align-items: center;
			gap: 0.35rem;
		}
	`;submitted=a(``);#e(e){e.preventDefault(),A.formUi.touchAll(),this.submitted.set(JSON.stringify(A.get(),null,2))}#t(){A.email.set(``),A.first.set(``),A.last.set(``),A.start.set(``),A.end.set(``),A.formUi.untouchAll(),this.submitted.set(``)}template(){return()=>{let t=A.check.errors.all.get();return l`
				<section class="demo-bind-block" id="signup">
					<h2>Sign-up form: binding + validation + form elements</h2>
					<p class="desc">
						One model, three kinds of control. Press <em>Submit</em> with empty fields: the browser blocks the
						submit and points at the first invalid control. Errors show on a control once it has been touched.
					</p>
	
					<form @submit=${e=>this.#e(e)}>
						<label class="demo-bind-field">
							Email (native input)
							<input type="text" .value=${s(A.email)} title=${A.email.check.errors.get().map(e=>e.message).join(`
`)} />
						</label>
	
						<p class="desc">Name (<code>FormElement</code>, errors merged into one state)</p>
						<demo-bind-merged .first=${s(A.first)} .last=${s(A.last)}></demo-bind-merged>
	
						<p class="desc">Stay (<code>FormGroup</code>, errors routed to each inner input)</p>
						<demo-bind-range .start=${s(A.start)} .end=${s(A.end)}></demo-bind-range>
	
						<div class="demo-actions">
							<button type="submit">Submit</button>
							<button type="button" class="tonal" @click=${()=>this.#t()}>Reset model</button>
						</div>
						<p class="demo-form-toggles">
							<label><input type="checkbox" .checked=${e(A.formUi.readonly.own)} /> Read-only (<code>formUi.readonly.own</code>)</label>
							<label><input type="checkbox" .checked=${e(A.formUi.disabled.own)} /> Disable form (<code>formUi.disabled.own</code>)</label>
						</p>
					</form>
	
					<p class="demo-bind-mirror">Model valid: <code>${String(A.check.valid.get())}</code></p>
					<pre class="demo-bind-mirror">${t.length?t.map(e=>`${e.path.join(`.`)}: ${e.message}`).join(`
`):`No errors`}</pre>
					<pre class="demo-bind-mirror">${this.submitted.get()||`Nothing submitted yet.`}</pre>
				</section>
			`}}};k=te(ce),j=ae(k,0,`DemoIntegrationSignup`,O,j),ie(k,1,j);var le=Object.create,M=Object.defineProperty,ue=Object.getOwnPropertyDescriptor,N=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),P=e=>{throw TypeError(e)},de=(e,t,n)=>t in e?M(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,F=(e,t)=>M(e,`name`,{value:t,configurable:!0}),fe=e=>[,,,le(e?.[N(`metadata`)]??null)],I=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],L=e=>e!==void 0&&typeof e!=`function`?P(`Function expected`):e,pe=(e,t,n,r,i)=>({kind:I[e],name:t,metadata:r,addInitializer:e=>n._?P(`Already initialized`):i.push(L(e||null))}),me=(e,t)=>de(t,N(`metadata`),e[3]),he=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},ge=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=I[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&ue(d<4?i:{get[n](){return ve(this,a)},set[n](e){return ye(this,a,e)}},n));d?p&&d<4&&F(a,(d>2?`set `:d>1?`get `:``)+n):F(i,n);for(var y=r.length-1;y>=0;y--)l=pe(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>_e(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?ve:be)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>ye(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?L(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?P(`Object expected`):(L(o=s.get)&&(v.get=o),L(o=s.set)&&(v.set=o),L(o=s.init)&&g.unshift(o));return d||me(e,i),v&&M(i,n,v),p?d^4?a:v:i},R=(e,t,n)=>t.has(e)||P(`Cannot `+n),_e=(e,t)=>Object(t)===t?e.has(t):P(`Cannot use the "in" operator on this value`),ve=(e,t,n)=>(R(e,t,`read from private field`),n?n.call(e):t.get(e)),ye=(e,t,n,r)=>(R(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),be=(e,t,n)=>(R(e,t,`access private method`),n),z,B,V,H=[`Ada`,`Alan`,`Grace`,`Linus`,`Margaret`,`Dennis`,`Barbara`,`Ken`,`Edsger`,`Radia`],xe=()=>Array.from({length:5e3},(e,t)=>({id:t,name:`${H[t%H.length]} #${t}`,age:18+t%60})),U=a({name:``,age:30}).with(o).with(c);U.name.check.validators.set([e=>e?void 0:{flag:r.valueMissing,message:`Name is required`},e=>String(e).length>=3?void 0:{flag:r.tooShort,message:`At least 3 characters`}]),U.age.check.validators.set([e=>e>=18&&e<=120?void 0:{flag:r.rangeOverflow,message:`Age must be 18–120`}]),z=[t(`demo-integration-directory`)];var W=class extends (V=n){static styles=g;people=a(xe(),{key:e=>e.id});search=a(``);visible=this.people.filter(e=>e.name.toLowerCase().includes(this.search.get().trim().toLowerCase()));#e=u(this.visible,{itemSize:36,extraRows:4});#t=5e3;#n(){if(U.formUi.touchAll(),!U.check.valid.get()){this.querySelector(`form`)?.reportValidity();return}let e={id:this.#t++,name:U.name.get(),age:Number(U.age.get())};this.people.update(t=>[e,...t]),U.name.set(``),U.formUi.untouchAll()}template(){return()=>l`
				<section class="demo-bind-block" id="directory">
					<h2>People directory</h2>
					<p class="desc">
						<code>bind()</code> drives the search box, <code>formBind()</code> the form: validators on the model
						are mirrored onto the inputs and <code>formUi</code> tracks touched, and <code>virtualize()</code> keeps the list small however many people match.
					</p>
	
					<label class="demo-bind-field">
						Search
						<input type="search" placeholder="filter by name" .value=${e(this.search)} />
					</label>
					<p class="demo-bind-mirror">Showing <code>${this.visible.length}</code> of <code>${this.people.length}</code></p>
	
					<div class="demo-v-scroller demo-v-scroller-y">
						<div>
							${i(this.#e,e=>l`
									<div class="demo-v-row ${e.id.peek()%2==0?`demo-v-row-even`:``}" style="height: 36px; box-sizing: border-box">
										<span>${e.name} · ${e.age}</span>
									</div>
								`)}
						</div>
					</div>
	
					<h3>Add a person</h3>
					<form @submit=${e=>{e.preventDefault(),this.#n()}}>
						<label class="demo-bind-field">
							Name
							<input type="text" .value=${s(U.name)} />
						</label>
						<label class="demo-bind-field">
							Age
							<input type="number" .value=${s(U.age)} />
						</label>
						<div class="demo-actions">
							<button type="submit">Add</button>
						</div>
					</form>
				</section>
			`}};B=fe(V),W=ge(B,0,`DemoIntegrationDirectory`,z,W),he(B,1,W);var Se=`// Integration: one <form> mixing a native control, a plain FormElement and a FormGroup, all bound to the\r
// same \`state\` model whose validators drive every control's constraint validation.\r
//   - native <input>         → formBind() mirrors errors via setCustomValidity\r
//   - FormElement (merged)   → first/last errors unioned into the host's single validity state\r
//   - FormGroup (range)      → each property's errors routed to its own inner input\r
// The browser's own submit validation then blocks the submit while any control is invalid.\r
import { bind, css, t, tag, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
import { check, flags, formBind, formUi, required, email } from '@std-ui/ext';\r
import '../../bind/sections/validation/merged-control.js';\r
import '../../bind/sections/validation/range-control.js';\r
\r
const model = store({ email: '', first: '', last: '', start: '', end: '' }).with(check).with(formUi);\r
model.email.check.validators.set([required('Email is required'), email('Not a valid email')]);\r
model.first.check.validators.set([required('First name required')]);\r
model.last.check.validators.set([required('Last name required')]);\r
model.start.check.validators.set([required('Start required')]);\r
model.end.check.validators.set([\r
	required('End required'),\r
	v => (!v || !model.start.get() || String(v) >= String(model.start.get()) ? undefined : { flag: flags.rangeUnderflow, message: 'End is before start' }),\r
]);\r
\r
@tag('demo-integration-signup')\r
export class DemoIntegrationSignup extends UIElement {\r
	static override styles = css\`\r
		input:read-only:not([type='checkbox']):not([type='radio']),\r
		textarea:read-only {\r
			background-color: var(--std-sys-color-surface-container-high);\r
			color: var(--std-sys-color-on-surface-variant);\r
		}\r
\r
		input:disabled:not([type='checkbox']):not([type='radio']),\r
		textarea:disabled {\r
			opacity: 0.65;\r
			cursor: not-allowed;\r
		}\r
\r
		.demo-form-toggles {\r
			display: flex;\r
			flex-wrap: wrap;\r
			gap: 0.75rem 1rem;\r
			margin: 0.5rem 0 0;\r
			font-size: 0.875rem;\r
		}\r
\r
		.demo-form-toggles label {\r
			display: inline-flex;\r
			align-items: center;\r
			gap: 0.35rem;\r
		}\r
	\`;\r
\r
	readonly submitted = store('');\r
\r
	#submit(e: Event): void {\r
		e.preventDefault();\r
		model.formUi.touchAll();\r
		this.submitted.set(JSON.stringify(model.get(), null, 2));\r
	}\r
\r
	#reset(): void {\r
		model.email.set('');\r
		model.first.set('');\r
		model.last.set('');\r
		model.start.set('');\r
		model.end.set('');\r
		model.formUi.untouchAll();\r
		this.submitted.set('');\r
	}\r
\r
	protected override template() {\r
		return () => {\r
			const errors = model.check.errors.all.get();\r
			return t\`\r
				<section class="demo-bind-block" id="signup">\r
					<h2>Sign-up form: binding + validation + form elements</h2>\r
					<p class="desc">\r
						One model, three kinds of control. Press <em>Submit</em> with empty fields: the browser blocks the\r
						submit and points at the first invalid control. Errors show on a control once it has been touched.\r
					</p>\r
	\r
					<form @submit=\${(e: Event) => this.#submit(e)}>\r
						<label class="demo-bind-field">\r
							Email (native input)\r
							<input type="text" .value=\${formBind(model.email)} title=\${model.email.check.errors.get().map(e => e.message).join('\\n')} />\r
						</label>\r
	\r
						<p class="desc">Name (<code>FormElement</code>, errors merged into one state)</p>\r
						<demo-bind-merged .first=\${formBind(model.first)} .last=\${formBind(model.last)}></demo-bind-merged>\r
	\r
						<p class="desc">Stay (<code>FormGroup</code>, errors routed to each inner input)</p>\r
						<demo-bind-range .start=\${formBind(model.start)} .end=\${formBind(model.end)}></demo-bind-range>\r
	\r
						<div class="demo-actions">\r
							<button type="submit">Submit</button>\r
							<button type="button" class="tonal" @click=\${() => this.#reset()}>Reset model</button>\r
						</div>\r
						<p class="demo-form-toggles">\r
							<label><input type="checkbox" .checked=\${bind(model.formUi.readonly.own)} /> Read-only (<code>formUi.readonly.own</code>)</label>\r
							<label><input type="checkbox" .checked=\${bind(model.formUi.disabled.own)} /> Disable form (<code>formUi.disabled.own</code>)</label>\r
						</p>\r
					</form>\r
	\r
					<p class="demo-bind-mirror">Model valid: <code>\${String(model.check.valid.get())}</code></p>\r
					<pre class="demo-bind-mirror">\${errors.length ? errors.map(e => \`\${e.path.join('.')}: \${e.message}\`).join('\\n') : 'No errors'}</pre>\r
					<pre class="demo-bind-mirror">\${this.submitted.get() || 'Nothing submitted yet.'}</pre>\r
				</section>\r
			\`;\r
		};\r
	}\r
}\r
`,Ce=`// Integration: a people directory combining several features at once.\r
//   - \`state\` + validators      → the "add person" form model\r
//   - \`bind()\` / \`formBind()\`   → two-way search box; form fields with validation + touched mirrored onto the inputs\r
//   - \`virtualizer()\` + \`virtualize()\` → the (filtered) list stays windowed however many people exist\r
//   - \`state\` + \`UIElement\`/\`t\` → the list itself and re-rendering\r
import { bind, t, tag, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
import { check, flags, formBind, formUi, virtualize, virtualizer } from '@std-ui/ext';\r
import { virtualizeListStyles } from '../../../shared/virtualize-list-styles.js';\r
\r
type Person = { id: number; name: string; age: number };\r
\r
const NAMES = ['Ada', 'Alan', 'Grace', 'Linus', 'Margaret', 'Dennis', 'Barbara', 'Ken', 'Edsger', 'Radia'];\r
const seed = (): Person[] =>\r
	Array.from({ length: 5_000 }, (_, id) => ({ id, name: \`\${NAMES[id % NAMES.length]} #\${id}\`, age: 18 + (id % 60) }));\r
\r
const draft = store({ name: '', age: 30 }).with(check).with(formUi);\r
draft.name.check.validators.set([\r
	v => (v ? undefined : { flag: flags.valueMissing, message: 'Name is required' }),\r
	v => (String(v).length >= 3 ? undefined : { flag: flags.tooShort, message: 'At least 3 characters' }),\r
]);\r
draft.age.check.validators.set([\r
	v => (v >= 18 && v <= 120 ? undefined : { flag: flags.rangeOverflow, message: 'Age must be 18–120' }),\r
]);\r
\r
@tag('demo-integration-directory')\r
export class DemoIntegrationDirectory extends UIElement {\r
	static override styles = virtualizeListStyles;\r
\r
	readonly people = store<Person[]>(seed(), { key: p => p.id });\r
	readonly search = store('');\r
	// A derived keyed list: it follows \`people\` and \`search\`, and keeps each person's row while filtering.\r
	readonly visible = this.people.filter(p => p.name.toLowerCase().includes(this.search.get().trim().toLowerCase()));\r
	readonly #v = virtualizer(this.visible, { itemSize: 36, extraRows: 4 });\r
	#nextId = 5_000;\r
\r
	#add(): void {\r
		draft.formUi.touchAll();\r
		if (!draft.check.valid.get()) {\r
			this.querySelector<HTMLFormElement>('form')?.reportValidity();\r
			return;\r
		}\r
		const person: Person = { id: this.#nextId++, name: draft.name.get(), age: Number(draft.age.get()) };\r
		this.people.update(list => [person, ...list]);\r
		draft.name.set('');\r
		draft.formUi.untouchAll();\r
	}\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<section class="demo-bind-block" id="directory">\r
					<h2>People directory</h2>\r
					<p class="desc">\r
						<code>bind()</code> drives the search box, <code>formBind()</code> the form: validators on the model\r
						are mirrored onto the inputs and <code>formUi</code> tracks touched, and <code>virtualize()</code> keeps the list small however many people match.\r
					</p>\r
	\r
					<label class="demo-bind-field">\r
						Search\r
						<input type="search" placeholder="filter by name" .value=\${bind(this.search)} />\r
					</label>\r
					<p class="demo-bind-mirror">Showing <code>\${this.visible.length}</code> of <code>\${this.people.length}</code></p>\r
	\r
					<div class="demo-v-scroller demo-v-scroller-y">\r
						<div>\r
							\${virtualize(\r
								this.#v,\r
								p => t\`\r
									<div class="demo-v-row \${p.id.peek() % 2 === 0 ? 'demo-v-row-even' : ''}" style="height: 36px; box-sizing: border-box">\r
										<span>\${p.name} · \${p.age}</span>\r
									</div>\r
								\`,\r
							)}\r
						</div>\r
					</div>\r
	\r
					<h3>Add a person</h3>\r
					<form @submit=\${(e: Event) => { e.preventDefault(); this.#add(); }}>\r
						<label class="demo-bind-field">\r
							Name\r
							<input type="text" .value=\${formBind(draft.name)} />\r
						</label>\r
						<label class="demo-bind-field">\r
							Age\r
							<input type="number" .value=\${formBind(draft.age)} />\r
						</label>\r
						<div class="demo-actions">\r
							<button type="submit">Add</button>\r
						</div>\r
					</form>\r
				</section>\r
			\`;\r
		};\r
	}\r
}\r
`,we=Object.create,G=Object.defineProperty,Te=Object.getOwnPropertyDescriptor,K=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),q=e=>{throw TypeError(e)},Ee=(e,t,n)=>t in e?G(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,J=(e,t)=>G(e,`name`,{value:t,configurable:!0}),De=e=>[,,,we(e?.[K(`metadata`)]??null)],Y=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],X=e=>e!==void 0&&typeof e!=`function`?q(`Function expected`):e,Oe=(e,t,n,r,i)=>({kind:Y[e],name:t,metadata:r,addInitializer:e=>n._?q(`Already initialized`):i.push(X(e||null))}),ke=(e,t)=>Ee(t,K(`metadata`),e[3]),Ae=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},je=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Y[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Te(d<4?i:{get[n](){return Ne(this,a)},set[n](e){return Pe(this,a,e)}},n));d?p&&d<4&&J(a,(d>2?`set `:d>1?`get `:``)+n):J(i,n);for(var y=r.length-1;y>=0;y--)l=Oe(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Me(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Ne:Fe)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>Pe(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?X(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?q(`Object expected`):(X(o=s.get)&&(v.get=o),X(o=s.set)&&(v.set=o),X(o=s.init)&&g.unshift(o));return d||ke(e,i),v&&G(i,n,v),p?d^4?a:v:i},Z=(e,t,n)=>t.has(e)||q(`Cannot `+n),Me=(e,t)=>Object(t)===t?e.has(t):q(`Cannot use the "in" operator on this value`),Ne=(e,t,n)=>(Z(e,t,`read from private field`),n?n.call(e):t.get(e)),Pe=(e,t,n,r)=>(Z(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Fe=(e,t,n)=>(Z(e,t,`access private method`),n),Ie,Q,Le,Re={"signup-form-section.ts":Se,"merged-control.ts (FormElement)":p,"range-control.ts (FormGroup)":h},ze={"directory-section.ts":Ce};Ie=[t(`demo-integration-page`)];var $=class extends (Le=n){template(){return()=>l`
				<code-preview .files=${Re}>
					<demo-integration-signup></demo-integration-signup>
				</code-preview>
				<code-preview .files=${ze}>
					<demo-integration-directory></demo-integration-directory>
				</code-preview>
			`}};Q=De(Le),$=je(Q,0,`DemoIntegrationPage`,Ie,$),Ae(Q,1,$);