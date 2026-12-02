import{H as e,L as t,M as n,U as r,W as i,f as a,j as o,n as s,q as c,t as l,z as u}from"./index-B0L1RYax.js";import"./code-preview-WpKWF3K2.js";var d=Object.create,f=Object.defineProperty,p=Object.getOwnPropertyDescriptor,m=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),h=e=>{throw TypeError(e)},g=(e,t,n)=>t in e?f(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,_=(e,t)=>f(e,`name`,{value:t,configurable:!0}),v=e=>[,,,d(e?.[m(`metadata`)]??null)],y=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],b=e=>e!==void 0&&typeof e!=`function`?h(`Function expected`):e,ee=(e,t,n,r,i)=>({kind:y[e],name:t,metadata:r,addInitializer:e=>n._?h(`Already initialized`):i.push(b(e||null))}),te=(e,t)=>g(t,m(`metadata`),e[3]),x=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},S=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,m=!!(t&8),g=!!(t&16),v=d>3?e.length+1:d?m?1:2:0,x=y[d+5],S=d>3&&(e[v-1]=[]),C=e[v]||(e[v]=[]),w=d&&(!g&&!m&&(i=i.prototype),d<5&&(d>3||!g)&&p(d<4?i:{get[n](){return re(this,a)},set[n](e){return ie(this,a,e)}},n));d?g&&d<4&&_(a,(d>2?`set `:d>1?`get `:``)+n):_(i,n);for(var T=r.length-1;T>=0;T--)l=ee(d,n,c={},e[3],C),d&&(l.static=m,l.private=g,u=l.access={has:g?e=>ne(i,e):e=>n in e},d^3&&(u.get=g?e=>(d^1?re:ae)(e,i,d^4?a:w.get):e=>e[n]),d>2&&(u.set=g?(e,t)=>ie(e,i,t,d^4?a:w.set):(e,t)=>e[n]=t)),s=(0,r[T])(d?d<4?g?a:w[x]:d>4?void 0:{get:w.get,set:w.set}:i,l),c._=1,d^4||s===void 0?b(s)&&(d>4?S.unshift(s):d?g?a=s:w[x]=s:i=s):typeof s!=`object`||!s?h(`Object expected`):(b(o=s.get)&&(w.get=o),b(o=s.set)&&(w.set=o),b(o=s.init)&&S.unshift(o));return d||te(e,i),w&&f(i,n,w),g?d^4?a:w:i},C=(e,t,n)=>t.has(e)||h(`Cannot `+n),ne=(e,t)=>Object(t)===t?e.has(t):h(`Cannot use the "in" operator on this value`),re=(e,t,n)=>(C(e,t,`read from private field`),n?n.call(e):t.get(e)),ie=(e,t,n,r)=>(C(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),ae=(e,t,n)=>(C(e,t,`access private method`),n),w,T,oe,se,E,ce,le=class extends o{now=a(Date.now());running=a(!0);connected(){this.effect(e=>{if(!this.running.get())return;let t=setInterval(()=>this.now.set(Date.now()),1e3);e(()=>clearInterval(t))})}toggle(){this.running.set(!this.running.peek())}};w=[t(`demo-feat-clock`)];var D=class extends (oe=n){#e=new le(this);#t=new l(this,{" ":e=>{e.preventDefault(),this.#e.toggle()}});template(){return()=>c`
				<div tabindex="0">
					<time>${new Date(this.#e.now.get()).toLocaleTimeString()}</time>
					<button type="button" @click=${()=>this.#e.toggle()}>${this.#e.running.get()?`pause`:`resume`}</button>
					<small>focus here and press Space</small>
				</div>
			`}};T=v(oe),D=S(T,0,`DemoFeatClock`,w,D),x(T,1,D),se=[t(`demo-feat-clock-section`)];var ue=class extends (ce=n){template(){return()=>c`
				<section id="clock">
					<h2>Feature objects</h2>
					<p class="desc">
						<code>ClockFeat</code> owns its signals, timer and cleanup; <code>HotkeyFeat</code> comes from ext.
						Both are created in field initializers, so the element class only wires them together.
						Remove the element and the interval and key listener are gone.
					</p>
					<demo-feat-clock></demo-feat-clock>
				</section>
			`}};E=v(ce),ue=S(E,0,`DemoFeatClockSection`,se,ue),x(E,1,ue);var de=Object.create,O=Object.defineProperty,fe=Object.getOwnPropertyDescriptor,pe=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),k=e=>{throw TypeError(e)},me=(e,t,n)=>t in e?O(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,he=(e,t)=>O(e,`name`,{value:t,configurable:!0}),ge=e=>[,,,de(e?.[pe(`metadata`)]??null)],_e=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],A=e=>e!==void 0&&typeof e!=`function`?k(`Function expected`):e,ve=(e,t,n,r,i)=>({kind:_e[e],name:t,metadata:r,addInitializer:e=>n._?k(`Already initialized`):i.push(A(e||null))}),ye=(e,t)=>me(t,pe(`metadata`),e[3]),be=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},xe=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=_e[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&fe(d<4?i:{get[n](){return Ce(this,a)},set[n](e){return we(this,a,e)}},n));d?p&&d<4&&he(a,(d>2?`set `:d>1?`get `:``)+n):he(i,n);for(var y=r.length-1;y>=0;y--)l=ve(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Se(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Ce:Te)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>we(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?A(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?k(`Object expected`):(A(o=s.get)&&(v.get=o),A(o=s.set)&&(v.set=o),A(o=s.init)&&g.unshift(o));return d||ye(e,i),v&&O(i,n,v),p?d^4?a:v:i},j=(e,t,n)=>t.has(e)||k(`Cannot `+n),Se=(e,t)=>Object(t)===t?e.has(t):k(`Cannot use the "in" operator on this value`),Ce=(e,t,n)=>(j(e,t,`read from private field`),n?n.call(e):t.get(e)),we=(e,t,n,r)=>(j(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Te=(e,t,n)=>(j(e,t,`access private method`),n),Ee=[t(`demo-feat-counter`),s({ArrowUp:e=>e.currentTarget.count.update(e=>e+1),ArrowDown:e=>e.currentTarget.count.update(e=>e-1)})],M,De,Oe,N,ke,Ae=class extends (De=n){static styles=u`div:focus { outline: 2px solid currentColor; outline-offset: 2px; }`;count=a(0);template(){return()=>c`<div tabindex="0">count: <b>${this.count.get()}</b> <small>focus, then ArrowUp / ArrowDown</small></div>`}};M=ge(De),Ae=xe(M,0,`DemoFeatCounter`,Ee,Ae),be(M,1,Ae),Oe=[t(`demo-feat-decorator-section`)];var je=class extends (ke=n){template(){return()=>c`
				<section id="decorator">
					<h2>Decorator attachment</h2>
					<p class="desc">
						<code>@hotkeys()</code> calls <code>UIFeat.attachTo()</code>: each instance below gets its own feature,
						created on its first connect. The class body has no key-handling code.
					</p>
					<demo-feat-counter></demo-feat-counter>
					<demo-feat-counter></demo-feat-counter>
				</section>
			`}};N=ge(ke),je=xe(N,0,`DemoFeatDecoratorSection`,Oe,je),be(N,1,je);var Me=`// A custom \`UIFeat\` (clock with timer cleanup) composed with a ready-made one (\`HotkeyFeat\`) in field initializers.\r
import { t, tag, UIElement, UIFeat } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
import { HotkeyFeat } from '@std-ui/ext';\r
\r
class ClockFeat extends UIFeat {\r
	readonly now = store(Date.now());\r
	readonly running = store(true);\r
\r
	protected override connected() {\r
		// Re-runs on every connect; the effect is disposed on disconnect, and so is the interval via the cleanup.\r
		this.effect((onCleanup) => {\r
			if (!this.running.get()) return;\r
			const id = setInterval(() => this.now.set(Date.now()), 1000);\r
			onCleanup(() => clearInterval(id));\r
		});\r
	}\r
\r
	toggle(): void {\r
		this.running.set(!this.running.peek());\r
	}\r
}\r
\r
@tag('demo-feat-clock')\r
export class DemoFeatClock extends UIElement {\r
	readonly #clock = new ClockFeat(this);\r
	// Space toggles the clock while this element (or a child) has focus.\r
	readonly #keys = new HotkeyFeat(this, { ' ': (e) => { e.preventDefault(); this.#clock.toggle(); } });\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<div tabindex="0">\r
					<time>\${new Date(this.#clock.now.get()).toLocaleTimeString()}</time>\r
					<button type="button" @click=\${() => this.#clock.toggle()}>\${this.#clock.running.get() ? 'pause' : 'resume'}</button>\r
					<small>focus here and press Space</small>\r
				</div>\r
			\`;\r
		};\r
	}\r
}\r
\r
@tag('demo-feat-clock-section')\r
export class DemoFeatClockSection extends UIElement {\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<section id="clock">\r
					<h2>Feature objects</h2>\r
					<p class="desc">\r
						<code>ClockFeat</code> owns its signals, timer and cleanup; <code>HotkeyFeat</code> comes from ext.\r
						Both are created in field initializers, so the element class only wires them together.\r
						Remove the element and the interval and key listener are gone.\r
					</p>\r
					<demo-feat-clock></demo-feat-clock>\r
				</section>\r
			\`;\r
		};\r
	}\r
}\r
`,Ne=`// Class-level attachment: \`@hotkeys()\` (built on \`UIFeat.attachTo\`) gives every instance its own feature.\r
import { css, t, tag, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
import { hotkeys } from '@std-ui/ext';\r
\r
@tag('demo-feat-counter')\r
@hotkeys({\r
	ArrowUp: (e) => (e.currentTarget as DemoFeatCounter).count.update((n) => n + 1),\r
	ArrowDown: (e) => (e.currentTarget as DemoFeatCounter).count.update((n) => n - 1),\r
})\r
export class DemoFeatCounter extends UIElement {\r
	static override styles = css\`div:focus { outline: 2px solid currentColor; outline-offset: 2px; }\`;\r
	readonly count = store(0);\r
\r
	protected override template() {\r
		return () => {\r
			return t\`<div tabindex="0">count: <b>\${this.count.get()}</b> <small>focus, then ArrowUp / ArrowDown</small></div>\`;\r
		};\r
	}\r
}\r
\r
@tag('demo-feat-decorator-section')\r
export class DemoFeatDecoratorSection extends UIElement {\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<section id="decorator">\r
					<h2>Decorator attachment</h2>\r
					<p class="desc">\r
						<code>@hotkeys()</code> calls <code>UIFeat.attachTo()</code>: each instance below gets its own feature,\r
						created on its first connect. The class body has no key-handling code.\r
					</p>\r
					<demo-feat-counter></demo-feat-counter>\r
					<demo-feat-counter></demo-feat-counter>\r
				</section>\r
			\`;\r
		};\r
	}\r
}\r
`,Pe=`// Computed early return: leaf -> mid (parity) -> parent (label) -> effect. When \`mid\` recomputes to the
// same value, its version does not bump, so \`parent\` and the effect are skipped.
import { computed, state, t, tag, UIElement } from '@std-ui/core';

@tag('demo-feat-computed-skip')
export class DemoFeatComputedSkip extends UIElement {
	readonly leaf = state(1);
	// Run counters are plain state written from outside the graph; peek() so they are never tracked.
	readonly runs = state({ mid: 0, parent: 0, effect: 0 });

	readonly #bump = (k: 'mid' | 'parent' | 'effect') =>
		queueMicrotask(() => this.runs.update((r) => ({ ...r, [k]: r[k] + 1 })));

	readonly mid = computed(() => {
		this.#bump('mid');
		return this.leaf.get() % 2;
	});
	readonly parent = computed(() => {
		this.#bump('parent');
		return this.mid.get() === 0 ? 'even' : 'odd';
	});

	protected override connect() {
		this.effect(() => {
			this.parent.get();
			this.#bump('effect');
		});
	}

	protected override template() {
		return () => {
			const r = this.runs.get();
			return t\`
				<div>
					<button type="button" @click=\${() => this.leaf.update((n) => n + 1)}>leaf +1 (parity flips)</button>
					<button type="button" @click=\${() => this.leaf.update((n) => n + 2)}>leaf +2 (parity same)</button>
					<p>leaf: <b>\${this.leaf.get()}</b> &rarr; parent: <b>\${this.parent.get()}</b></p>
					<p>mid ran <b>\${r.mid}</b>, parent ran <b>\${r.parent}</b>, effect ran <b>\${r.effect}</b></p>
				</div>
			\`;
		};
	}
}

@tag('demo-feat-computed-skip-section')
export class DemoFeatComputedSkipSection extends UIElement {
	protected override template() {
		return () => {
			return t\`
				<section id="computed-skip">
					<h2>Computed early return</h2>
					<p class="desc">
						<code>+2</code> changes the leaf but <code>mid</code> returns the same parity: only <code>mid</code> reruns;
						<code>parent</code> and the effect are skipped. <code>+1</code> flips it, so all three run.
					</p>
					<demo-feat-computed-skip></demo-feat-computed-skip>
				</section>
			\`;
		};
	}
}
`,Fe=`// Signal bindings: a bare signal in a template slot (\`\${this.count}\`) is followed by the slot itself, so a
// change patches that slot and \`template()\` is not re-run. Reading it (\`\${this.count.get()}\`) makes the whole
// template depend on it and re-run. The run counter below is itself a bare signal, so showing it does not
// re-run the template (it would loop otherwise).
import { computed, raw, state, t, tag, UIElement } from '@std-ui/core';

@tag('demo-feat-signal-binding-bare')
export class DemoFeatSignalBindingBare extends UIElement {
	readonly count = state(0);
	readonly doubled = computed(() => this.count.get() * 2);
	// A field, not an inline computed() in template(): a new computed per run would be rebound each time.
	readonly odd = computed(() => this.count.get() % 2 === 1);
	readonly runs = state(0);

	protected override template() {
		return () => {
			// Written from a microtask through update() (which peeks), so the counter is never a dependency of this template.
			queueMicrotask(() => this.runs.update((n) => n + 1));
			return t\`
				<div>
					<button type="button" @click=\${() => this.count.update((n) => n + 1)}>count +1</button>
					<p>count: <b>\${this.count}</b>, doubled: <b>\${this.doubled}</b></p>
					<p>
						<progress max="20" .value=\${this.count}></progress>
						<input type="checkbox" disabled ?checked=\${this.odd} /> odd
					</p>
					<p>template() ran <b>\${this.runs}</b> time(s)</p>
				</div>
			\`;
		};
	}
}

@tag('demo-feat-signal-binding-read')
export class DemoFeatSignalBindingRead extends UIElement {
	readonly count = state(0);
	readonly runs = state(0);

	protected override template() {
		return () => {
			queueMicrotask(() => this.runs.update((n) => n + 1));
			return t\`
				<div>
					<button type="button" @click=\${() => this.count.update((n) => n + 1)}>count +1</button>
					<p>count: <b>\${this.count.get()}</b></p>
					<p>template() ran <b>\${this.runs}</b> time(s)</p>
				</div>
			\`;
		};
	}
}

@tag('demo-feat-signal-binding-raw')
export class DemoFeatSignalBindingRaw extends UIElement {
	readonly count = state(3);

	protected override template() {
		return () => {
			// \`.prop=\${sig}\` hands the element the value; \`raw(sig)\` hands it the signal itself.
			return t\`
				<div>
					<button type="button" @click=\${() => this.count.update((n) => n + 1)}>count +1</button>
					<demo-feat-signal-binding-probe .value=\${this.count} .source=\${raw(this.count)}></demo-feat-signal-binding-probe>
				</div>
			\`;
		};
	}
}

// A plain custom element with \`value\` / \`source\` setters, so the demo can show what a \`.prop\` binding delivers.
class DemoFeatSignalBindingProbe extends HTMLElement {
	#value: unknown;
	#source: { peek?: unknown } | undefined;
	set value(next: unknown) {
		this.#value = next;
		this.#show();
	}
	set source(next: { peek?: unknown } | undefined) {
		this.#source = next;
		this.#show();
	}
	#show() {
		this.textContent = \`.value received: \${String(this.#value)}; .source received a signal: \${typeof this.#source?.peek === 'function'}\`;
	}
}
if (!customElements.get('demo-feat-signal-binding-probe')) customElements.define('demo-feat-signal-binding-probe', DemoFeatSignalBindingProbe); // guard: hot reload re-runs this module

@tag('demo-feat-signal-binding-section')
export class DemoFeatSignalBindingSection extends UIElement {
	protected override template() {
		return () => {
			return t\`
				<section id="signal-binding">
					<h2>Signal bindings</h2>
					<p class="desc">
						Bind a signal itself, not its value: put <code>this.count</code> in the slot. The slot (child, attribute,
						<code>?attr</code> or <code>.prop</code>) follows it and patches only itself, so <code>template()</code>
						runs once. Writing <code>this.count.get()</code> there reads it in the template and re-runs the whole thing.
						In a <code>.prop</code> binding, <code>raw(sig)</code> passes the signal object itself.
					</p>
					<h3>Bare signals</h3>
					<demo-feat-signal-binding-bare></demo-feat-signal-binding-bare>
					<h3>Read in the template</h3>
					<demo-feat-signal-binding-read></demo-feat-signal-binding-read>
					<h3><code>.prop</code> and <code>raw()</code></h3>
					<demo-feat-signal-binding-raw></demo-feat-signal-binding-raw>
				</section>
			\`;
		};
	}
}
`,Ie=Object.create,Le=Object.defineProperty,Re=Object.getOwnPropertyDescriptor,ze=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),P=e=>{throw TypeError(e)},Be=(e,t,n)=>t in e?Le(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Ve=(e,t)=>Le(e,`name`,{value:t,configurable:!0}),He=e=>[,,,Ie(e?.[ze(`metadata`)]??null)],Ue=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],F=e=>e!==void 0&&typeof e!=`function`?P(`Function expected`):e,We=(e,t,n,r,i)=>({kind:Ue[e],name:t,metadata:r,addInitializer:e=>n._?P(`Already initialized`):i.push(F(e||null))}),Ge=(e,t)=>Be(t,ze(`metadata`),e[3]),Ke=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},qe=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Ue[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Re(d<4?i:{get[n](){return Ye(this,a)},set[n](e){return Xe(this,a,e)}},n));d?p&&d<4&&Ve(a,(d>2?`set `:d>1?`get `:``)+n):Ve(i,n);for(var y=r.length-1;y>=0;y--)l=We(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Je(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Ye:Ze)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>Xe(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?F(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?P(`Object expected`):(F(o=s.get)&&(v.get=o),F(o=s.set)&&(v.set=o),F(o=s.init)&&g.unshift(o));return d||Ge(e,i),v&&Le(i,n,v),p?d^4?a:v:i},I=(e,t,n)=>t.has(e)||P(`Cannot `+n),Je=(e,t)=>Object(t)===t?e.has(t):P(`Cannot use the "in" operator on this value`),Ye=(e,t,n)=>(I(e,t,`read from private field`),n?n.call(e):t.get(e)),Xe=(e,t,n,r)=>(I(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Ze=(e,t,n)=>(I(e,t,`access private method`),n),Qe,L,$e,et={"computed-skip-section.ts":Pe},tt={"signal-binding-section.ts":Fe},nt={"clock-section.ts":Me},rt={"decorator-section.ts":Ne};Qe=[t(`demo-feat-page`)];var R=class extends ($e=n){template(){return()=>c`
				<code-preview .files=${nt}><demo-feat-clock-section></demo-feat-clock-section></code-preview>
				<code-preview .files=${rt}><demo-feat-decorator-section></demo-feat-decorator-section></code-preview>
				<code-preview .files=${et}><demo-feat-computed-skip-section></demo-feat-computed-skip-section></code-preview>
				<code-preview .files=${tt}><demo-feat-signal-binding-section></demo-feat-signal-binding-section></code-preview>
			`}};L=He($e),R=qe(L,0,`DemoFeatPage`,Qe,R),Ke(L,1,R);var it=Object.create,z=Object.defineProperty,at=Object.getOwnPropertyDescriptor,ot=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),B=e=>{throw TypeError(e)},st=(e,t,n)=>t in e?z(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,ct=(e,t)=>z(e,`name`,{value:t,configurable:!0}),lt=e=>[,,,it(e?.[ot(`metadata`)]??null)],ut=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],V=e=>e!==void 0&&typeof e!=`function`?B(`Function expected`):e,dt=(e,t,n,r,i)=>({kind:ut[e],name:t,metadata:r,addInitializer:e=>n._?B(`Already initialized`):i.push(V(e||null))}),ft=(e,t)=>st(t,ot(`metadata`),e[3]),pt=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},mt=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=ut[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&at(d<4?i:{get[n](){return gt(this,a)},set[n](e){return _t(this,a,e)}},n));d?p&&d<4&&ct(a,(d>2?`set `:d>1?`get `:``)+n):ct(i,n);for(var y=r.length-1;y>=0;y--)l=dt(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>ht(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?gt:vt)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>_t(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?V(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?B(`Object expected`):(V(o=s.get)&&(v.get=o),V(o=s.set)&&(v.set=o),V(o=s.init)&&g.unshift(o));return d||ft(e,i),v&&z(i,n,v),p?d^4?a:v:i},H=(e,t,n)=>t.has(e)||B(`Cannot `+n),ht=(e,t)=>Object(t)===t?e.has(t):B(`Cannot use the "in" operator on this value`),gt=(e,t,n)=>(H(e,t,`read from private field`),n?n.call(e):t.get(e)),_t=(e,t,n,r)=>(H(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),vt=(e,t,n)=>(H(e,t,`access private method`),n),yt=[t(`demo-feat-computed-skip`)],U,bt,xt,W,St,G=class extends (bt=n){leaf=r(1);runs=r({mid:0,parent:0,effect:0});#e=e=>queueMicrotask(()=>this.runs.update(t=>({...t,[e]:t[e]+1})));mid=i(()=>(this.#e(`mid`),this.leaf.get()%2));parent=i(()=>(this.#e(`parent`),this.mid.get()===0?`even`:`odd`));connect(){this.effect(()=>{this.parent.get(),this.#e(`effect`)})}template(){return()=>{let e=this.runs.get();return c`
				<div>
					<button type="button" @click=${()=>this.leaf.update(e=>e+1)}>leaf +1 (parity flips)</button>
					<button type="button" @click=${()=>this.leaf.update(e=>e+2)}>leaf +2 (parity same)</button>
					<p>leaf: <b>${this.leaf.get()}</b> &rarr; parent: <b>${this.parent.get()}</b></p>
					<p>mid ran <b>${e.mid}</b>, parent ran <b>${e.parent}</b>, effect ran <b>${e.effect}</b></p>
				</div>
			`}}};U=lt(bt),G=mt(U,0,`DemoFeatComputedSkip`,yt,G),pt(U,1,G),xt=[t(`demo-feat-computed-skip-section`)];var K=class extends (St=n){template(){return()=>c`
				<section id="computed-skip">
					<h2>Computed early return</h2>
					<p class="desc">
						<code>+2</code> changes the leaf but <code>mid</code> returns the same parity: only <code>mid</code> reruns;
						<code>parent</code> and the effect are skipped. <code>+1</code> flips it, so all three run.
					</p>
					<demo-feat-computed-skip></demo-feat-computed-skip>
				</section>
			`}};W=lt(St),K=mt(W,0,`DemoFeatComputedSkipSection`,xt,K),pt(W,1,K);var Ct=Object.create,q=Object.defineProperty,wt=Object.getOwnPropertyDescriptor,Tt=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),J=e=>{throw TypeError(e)},Et=(e,t,n)=>t in e?q(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Dt=(e,t)=>q(e,`name`,{value:t,configurable:!0}),Y=e=>[,,,Ct(e?.[Tt(`metadata`)]??null)],Ot=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],X=e=>e!==void 0&&typeof e!=`function`?J(`Function expected`):e,kt=(e,t,n,r,i)=>({kind:Ot[e],name:t,metadata:r,addInitializer:e=>n._?J(`Already initialized`):i.push(X(e||null))}),At=(e,t)=>Et(t,Tt(`metadata`),e[3]),Z=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Q=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Ot[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&wt(d<4?i:{get[n](){return Nt(this,a)},set[n](e){return Pt(this,a,e)}},n));d?p&&d<4&&Dt(a,(d>2?`set `:d>1?`get `:``)+n):Dt(i,n);for(var y=r.length-1;y>=0;y--)l=kt(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Mt(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Nt:Ft)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>Pt(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?X(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?J(`Object expected`):(X(o=s.get)&&(v.get=o),X(o=s.set)&&(v.set=o),X(o=s.init)&&g.unshift(o));return d||At(e,i),v&&q(i,n,v),p?d^4?a:v:i},jt=(e,t,n)=>t.has(e)||J(`Cannot `+n),Mt=(e,t)=>Object(t)===t?e.has(t):J(`Cannot use the "in" operator on this value`),Nt=(e,t,n)=>(jt(e,t,`read from private field`),n?n.call(e):t.get(e)),Pt=(e,t,n,r)=>(jt(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Ft=(e,t,n)=>(jt(e,t,`access private method`),n),It=[t(`demo-feat-signal-binding-bare`)],Lt,Rt,zt,Bt,Vt,Ht,$,Ut,Wt,Gt,Kt,qt=class extends (Rt=n){count=r(0);doubled=i(()=>this.count.get()*2);odd=i(()=>this.count.get()%2==1);runs=r(0);template(){return()=>(queueMicrotask(()=>this.runs.update(e=>e+1)),c`
				<div>
					<button type="button" @click=${()=>this.count.update(e=>e+1)}>count +1</button>
					<p>count: <b>${this.count}</b>, doubled: <b>${this.doubled}</b></p>
					<p>
						<progress max="20" .value=${this.count}></progress>
						<input type="checkbox" disabled ?checked=${this.odd} /> odd
					</p>
					<p>template() ran <b>${this.runs}</b> time(s)</p>
				</div>
			`)}};Lt=Y(Rt),qt=Q(Lt,0,`DemoFeatSignalBindingBare`,It,qt),Z(Lt,1,qt),zt=[t(`demo-feat-signal-binding-read`)];var Jt=class extends (Vt=n){count=r(0);runs=r(0);template(){return()=>(queueMicrotask(()=>this.runs.update(e=>e+1)),c`
				<div>
					<button type="button" @click=${()=>this.count.update(e=>e+1)}>count +1</button>
					<p>count: <b>${this.count.get()}</b></p>
					<p>template() ran <b>${this.runs}</b> time(s)</p>
				</div>
			`)}};Bt=Y(Vt),Jt=Q(Bt,0,`DemoFeatSignalBindingRead`,zt,Jt),Z(Bt,1,Jt),Ht=[t(`demo-feat-signal-binding-raw`)];var Yt=class extends (Ut=n){count=r(3);template(){return()=>c`
				<div>
					<button type="button" @click=${()=>this.count.update(e=>e+1)}>count +1</button>
					<demo-feat-signal-binding-probe .value=${this.count} .source=${e(this.count)}></demo-feat-signal-binding-probe>
				</div>
			`}};$=Y(Ut),Yt=Q($,0,`DemoFeatSignalBindingRaw`,Ht,Yt),Z($,1,Yt);var Xt=class extends HTMLElement{#e;#t;set value(e){this.#e=e,this.#n()}set source(e){this.#t=e,this.#n()}#n(){this.textContent=`.value received: ${String(this.#e)}; .source received a signal: ${typeof this.#t?.peek==`function`}`}};customElements.get(`demo-feat-signal-binding-probe`)||customElements.define(`demo-feat-signal-binding-probe`,Xt),Wt=[t(`demo-feat-signal-binding-section`)];var Zt=class extends (Kt=n){template(){return()=>c`
				<section id="signal-binding">
					<h2>Signal bindings</h2>
					<p class="desc">
						Bind a signal itself, not its value: put <code>this.count</code> in the slot. The slot (child, attribute,
						<code>?attr</code> or <code>.prop</code>) follows it and patches only itself, so <code>template()</code>
						runs once. Writing <code>this.count.get()</code> there reads it in the template and re-runs the whole thing.
						In a <code>.prop</code> binding, <code>raw(sig)</code> passes the signal object itself.
					</p>
					<h3>Bare signals</h3>
					<demo-feat-signal-binding-bare></demo-feat-signal-binding-bare>
					<h3>Read in the template</h3>
					<demo-feat-signal-binding-read></demo-feat-signal-binding-read>
					<h3><code>.prop</code> and <code>raw()</code></h3>
					<demo-feat-signal-binding-raw></demo-feat-signal-binding-raw>
				</section>
			`}};Gt=Y(Kt),Zt=Q(Gt,0,`DemoFeatSignalBindingSection`,Wt,Zt),Z(Gt,1,Zt);